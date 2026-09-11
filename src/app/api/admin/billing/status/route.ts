import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { handleApiError, ApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/billing/status
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Возвращает текущий статус подписки, квоту хранилища и данные Stripe-подписки.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const sessionUser = await getCurrentUser(request);
    if (!sessionUser) {
      throw ApiError.unauthorized();
    }

    const user = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: {
        subscriptionTier: true,
        subscriptionStatus: true,
        storageLimitBytes: true,
        storageUsedBytes: true,
        stripeCustomerId: true,
        stripeSubscriptionId: true,
      },
    });

    if (!user) {
      throw ApiError.unauthorized("Пользователь не найден");
    }

    let subscription: Stripe.Subscription | null = null;

    if (user.stripeSubscriptionId) {
      subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
    }

    const usedBytes = Number(user.storageUsedBytes);
    const limitBytes = Number(user.storageLimitBytes);
    const percentage =
      limitBytes > 0
        ? Math.min(100, Math.round((usedBytes / limitBytes) * 100))
        : 0;

    // current_period_end живёт на SubscriptionItem (Stripe SDK 2026+)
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
