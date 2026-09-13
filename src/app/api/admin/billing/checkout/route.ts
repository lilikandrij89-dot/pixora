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
    const body: unknown = await request.json();
    const { plan } = checkoutSchema.parse(body);

    const targetPlan = PLANS[plan as PlanKey];

    if (!targetPlan.priceId) {
      throw ApiError.badRequest(
        `Stripe Price ID для плана ${plan} не настроен (STRIPE_${plan}_PRICE_ID)`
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

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    // 4. Создаём Checkout Session
    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: targetPlan.priceId,
          quantity: 1,
        },
      ],
      // Передаём план в metadata — webhook прочитает его
      subscription_data: {
        metadata: {
          userId: user.id,
          plan,
        },
      },
      // allow_promotion_codes: true, // включить при необходимости
      success_url: `${appUrl}/dashboard/billing?success=true`,
      cancel_url: `${appUrl}/dashboard/billing?canceled=true`,
    });

    if (!session.url) {
      throw new Error("Stripe не вернул URL сессии оплаты");
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    return handleApiError(error);
  }
}
