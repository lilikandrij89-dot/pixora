import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/guards";
import { stripe, PLANS, PlanKey } from "@/lib/stripe";
import { handleApiError, ApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// Validation
// ─────────────────────────────────────────────────────────────────────────────

const checkoutSchema = z.object({
  plan: z.enum(["PRO", "STUDIO"], {
    errorMap: () => ({ message: "Допустимые планы: PRO, STUDIO" }),
  }),
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/admin/billing/checkout
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Создаёт Stripe Checkout Session для оформления подписки.
 *
 * Flow:
 *  1. Если у пользователя ещё нет Stripe Customer — создаём его.
 *  2. Создаём Checkout Session в режиме subscription.
 *  3. Возвращаем `{ url }` — клиент редиректит браузер на этот URL.
 *
 * После успешной оплаты Stripe отправит webhook `checkout.session.completed`,
 * который обновит поля подписки в БД.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // 1. Аутентификация (загружает stripeCustomerId из БД)
    const user = await requireAuth(request);

    // 2. Валидация тела
    const body: any = await request.json();
    console.log("Отриманий body у checkout:", body);

    // Нормалізація вхідних даних: підтримуємо як tier, так і plan / priceId
    const incomingValue = (body.tier || body.plan || body.priceId || body.planName || "").toString().trim();

    // Визначаємо тариф та відповідний Price ID
    let targetTier: "PRO" | "STUDIO" = "PRO";
    let stripePriceId = process.env.STRIPE_PRO_PRICE_ID;

    if (
      incomingValue.toUpperCase() === "STUDIO" || 
      incomingValue === process.env.STRIPE_STUDIO_PRICE_ID
    ) {
      targetTier = "STUDIO";
      stripePriceId = process.env.STRIPE_STUDIO_PRICE_ID;
    } else {
      targetTier = "PRO";
      stripePriceId = process.env.STRIPE_PRO_PRICE_ID;
    }

    if (!stripePriceId || stripePriceId.startsWith("price_pro_xxx") || stripePriceId.startsWith("price_studio_xxx")) {
      return NextResponse.json(
        { 
          error: `Не вказано дійсний Stripe Price ID для тарифу ${targetTier}. Перевірте змінні STRIPE_PRO_PRICE_ID / STRIPE_STUDIO_PRICE_ID у файлі .env` 
        },
        { status: 400 }
      );
    }

    // 3. Создаём или переиспользуем Stripe Customer
    let stripeCustomerId = user.stripeCustomerId;

    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name || undefined,
        metadata: {
          userId: user.id,
          // Для быстрого поиска в Stripe Dashboard
          studioName: user.studioName ?? "",
        },
      });

      stripeCustomerId = customer.id;

      // Сохраняем немедленно — если следующий шаг упадёт,
      // при повторном запросе не создадим дублирующего Customer
      await prisma.user.update({
        where: { id: user.id },
        data: { stripeCustomerId },
      });
    }

    // Динамічно визначаємо URL
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    const protocol = request.headers.get("x-forwarded-proto") || "https";
    const dynamicUrl = origin || (host ? `${protocol}://${host}` : null);
    
    // Пріоритет: dynamicUrl (реальний хост) -> NEXT_PUBLIC_APP_URL -> localhost
    // Це виправляє помилку, коли в Vercel забули поміняти NEXT_PUBLIC_APP_URL і він досі localhost
    let appUrl = dynamicUrl || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    if (appUrl.includes("localhost") && process.env.VERCEL_URL) {
      appUrl = `https://${process.env.VERCEL_URL}`;
    }
    // 4. Создаём Checkout Session
    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: stripePriceId,
          quantity: 1,
        },
      ],
      // Передаём план в metadata — webhook прочитает его
      subscription_data: {
        metadata: {
          userId: user.id,
          plan: targetTier,
        },
      },
      // allow_promotion_codes: true, // включить при необходимости
      success_url: `${appUrl}/admin/settings?session_id={CHECKOUT_SESSION_ID}&success=true`,
      cancel_url: `${appUrl}/admin/settings?canceled=true`,
    });

    if (!session.url) {
      throw new Error("Stripe не вернул URL сессии оплаты");
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    return handleApiError(error);
  }
}
