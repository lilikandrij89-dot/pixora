import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { handleApiError, ApiError } from "@/lib/api-error";
import { STORAGE_LIMITS_BYTES, recalculateUserStorage } from "@/lib/storage-quota";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/billing/status
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Повертає поточний статус підписки, квоту сховища та дані Stripe-підписки.
 * Має механізм auto-healing: якщо підписка була оплачена у Stripe, але вебхук
 * не надійшов (наприклад, у локальному середовищі або Vercel), статус миттєво
 * підтягується зі Stripe API та зберігається у базі даних.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const sessionUser = await getCurrentUser(request);
    if (!sessionUser) {
      throw ApiError.unauthorized();
    }

    let user = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: {
        id: true,
        subscriptionTier: true,
        subscriptionStatus: true,
        storageLimitBytes: true,
        storageUsedBytes: true,
        stripeCustomerId: true,
        stripeSubscriptionId: true,
      },
    });

    if (!user) {
      throw ApiError.unauthorized("Користувача не знайдено");
    }

    let subscription: Stripe.Subscription | null = null;

    // 1. Якщо є stripeSubscriptionId — отримуємо підписку
    if (user.stripeSubscriptionId) {
      try {
        subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
      } catch (e) {
        console.warn("[Billing Status] Не вдалося завантажити subscription за ID:", e);
      }
    }

    // 2. Auto-healing: Якщо план FREE або stripeSubscriptionId відсутній, але є customerId — перевіряємо активні підписки у Stripe
    if ((user.subscriptionTier === "FREE" || !user.stripeSubscriptionId) && user.stripeCustomerId) {
      try {
        const activeSubs = await stripe.subscriptions.list({
          customer: user.stripeCustomerId,
          status: "active",
          limit: 1,
        });

        if (activeSubs.data.length > 0) {
          subscription = activeSubs.data[0];
          const priceId = subscription.items.data[0]?.price?.id;
          const planMeta = subscription.metadata?.plan?.toUpperCase();

          let targetTier: "PRO" | "STUDIO" = "PRO";
          if (planMeta === "STUDIO" || priceId === process.env.STRIPE_STUDIO_PRICE_ID) {
            targetTier = "STUDIO";
          } else if (planMeta === "PRO" || priceId === process.env.STRIPE_PRO_PRICE_ID) {
            targetTier = "PRO";
          }

          const newLimit = STORAGE_LIMITS_BYTES[targetTier];

          await prisma.user.update({
            where: { id: user.id },
            data: {
              subscriptionTier: targetTier,
              subscriptionStatus: "ACTIVE",
              stripeSubscriptionId: subscription.id,
              stripePriceId: priceId,
              storageLimitBytes: BigInt(newLimit),
            },
          });

          user.subscriptionTier = targetTier;
          user.subscriptionStatus = "ACTIVE";
          user.storageLimitBytes = BigInt(newLimit);
          user.stripeSubscriptionId = subscription.id;
        }
      } catch (e) {
        console.warn("[Billing Status] Помилка авто-синхронізації зі Stripe:", e);
      }
    }

    const usedBytes = Number(user.storageUsedBytes || 0);
    const limitBytes = Number(user.storageLimitBytes || STORAGE_LIMITS_BYTES.FREE);
    const percentage =
      limitBytes > 0
        ? Math.min(100, Math.round((usedBytes / limitBytes) * 100))
        : 0;

    const currentPeriodEnd =
      subscription?.items.data[0]?.current_period_end ?? null;

    return NextResponse.json({
      tier: user.subscriptionTier,
      status: user.subscriptionStatus,
      storage: {
        usedBytes,
        limitBytes,
        percentage,
      },
      subscription: {
        hasCustomer: Boolean(user.stripeCustomerId),
        hasActiveSubscription: Boolean(user.stripeSubscriptionId),
        currentPeriodEnd,
        cancelAtPeriodEnd: subscription?.cancel_at_period_end ?? false,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
