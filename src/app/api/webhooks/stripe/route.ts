import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

import { prisma } from "@/lib/prisma";
import { stripe, mapStripeStatus } from "@/lib/stripe";

// ─────────────────────────────────────────────────────────────────────────────
// Storage limit constants (BigInt — схема Prisma использует BigInt для этого поля)
// ─────────────────────────────────────────────────────────────────────────────

const STORAGE_LIMITS = {
  FREE:   BigInt(15   * 1024 * 1024 * 1024),        //  15 GB
  PRO:    BigInt(250  * 1024 * 1024 * 1024),        // 250 GB
  STUDIO: BigInt(1024 * 1024 * 1024 * 1024),        //   1 TB
} as const satisfies Record<string, bigint>;

// ─────────────────────────────────────────────────────────────────────────────
// Next.js config — отключаем bodyParser для raw body (обязательно для Stripe)
// ─────────────────────────────────────────────────────────────────────────────

export const config = {
  api: {
    bodyParser: false,
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/webhooks/stripe
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Обработчик вебхуков Stripe.
 *
 * Безопасность:
 *  - Верификация подписи через `stripe.webhooks.constructEvent` (HMAC-SHA256)
 *  - Сырое тело читается через `request.text()` — bodyParser отключён
 *  - Без верной подписи возвращаем 400 (не 401 — Stripe не обрабатывает 401)
 *
 * Обрабатываемые события:
 *  - `checkout.session.completed` → активация подписки (по userId из metadata)
 *  - `customer.subscription.updated` → обновление статуса (по stripeSubscriptionId)
 *  - `customer.subscription.deleted` → откат на FREE (по stripeSubscriptionId)
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  // 1. Читаем сырое тело — необходимо для верификации подписи Stripe
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[Stripe Webhook] STRIPE_WEBHOOK_SECRET не задан");
    return NextResponse.json({ error: "Webhook secret не настроен" }, { status: 500 });
  }

  if (!signature) {
    return NextResponse.json({ error: "Отсутствует stripe-signature" }, { status: 400 });
  }

  // 2. Верификация подписи — защита от поддельных запросов
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error(`[Stripe Webhook] Верификация подписи не прошла: ${message}`);
    return NextResponse.json(
      { error: `Webhook signature verification failed: ${message}` },
      { status: 400 }
    );
  }

  // 3. Диспетч событий
  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case "customer.subscription.updated":
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      default:
        // Игнорируем неизвестные события — не бросаем ошибку
        console.log(`[Stripe Webhook] Необработанное событие: ${event.type}`);
    }
  } catch (err) {
    // Логируем, но возвращаем 200 чтобы Stripe не ретраил бесконечно.
    // Для критичных ошибок — настроить алерты в Stripe Dashboard.
    console.error(`[Stripe Webhook] Ошибка обработки события ${event.type}:`, err);
  }

  // Stripe требует 200 для подтверждения получения
  return NextResponse.json({ received: true }, { status: 200 });
}

// ─────────────────────────────────────────────────────────────────────────────
// Event Handlers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * `checkout.session.completed`
 *
 * Срабатывает когда клиент успешно завершил оплату в Checkout.
 * Только для mode="subscription" — разовые платежи игнорируются.
 *
 * Идентификация пользователя: userId из subscription.metadata
 * (передаётся при создании Checkout Session → subscription_data.metadata).
 */
async function handleCheckoutCompleted(
  session: Stripe.Checkout.Session
): Promise<void> {
  if (session.mode !== "subscription") return;

  const subscriptionId = session.subscription as string | null;
  if (!subscriptionId) {
    console.warn("[Stripe Webhook] checkout.session.completed: нет subscriptionId");
    return;
  }

  // Получаем subscription для чтения metadata и price.id
  const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
    expand: ["items.data.price"],
  });

  const { userId, plan } = (subscription.metadata || {}) as { userId?: string; plan?: string };
  const targetUserId = userId || (session.metadata as any)?.userId;
  if (!targetUserId) {
    console.warn(
      "[Stripe Webhook] checkout.session.completed: нет userId в metadata",
      subscription.metadata
    );
    return;
  }

  const priceId = subscription.items.data[0]?.price?.id;
  const tier = resolveTierByPriceId(priceId, plan || (session.metadata as any)?.plan);

  await prisma.user.update({
    where: { id: targetUserId },
    data: {
      subscriptionTier:     tier,
      subscriptionStatus:   "ACTIVE",
      stripeCustomerId:     session.customer as string | undefined,
      stripeSubscriptionId: subscriptionId,
      stripePriceId:        priceId,
      storageLimitBytes:    STORAGE_LIMITS[tier as keyof typeof STORAGE_LIMITS],
    },
  });

  console.log(
    `[Stripe Webhook] Подписка активирована: user=${targetUserId} tier=${tier} sub=${subscriptionId}`
  );
}

/**
 * `customer.subscription.updated`
 *
 * Срабатывает при любом изменении подписки:
 *  - Успешный платёж (active)
 *  - Просроченный/неоплаченный (past_due, unpaid)
 *  - Смена тарифа (upgrade/downgrade)
 *
 * Идентификация пользователя: по `stripeSubscriptionId` в таблице users.
 * Тариф определяется по `subscription.items.data[0].price.id`.
 */
async function handleSubscriptionUpdated(
  subscription: Stripe.Subscription
): Promise<void> {
  const priceId = subscription.items.data[0]?.price?.id;
  const stripeStatus = subscription.status;

  const subscriptionStatus = mapStripeStatus(stripeStatus) as string;

  let subscriptionTier: string;
  let storageLimitBytes: bigint;

  if (stripeStatus === "active" || stripeStatus === "trialing") {
    subscriptionTier  = resolveTierByPriceId(priceId);
    storageLimitBytes = STORAGE_LIMITS[subscriptionTier as keyof typeof STORAGE_LIMITS];
  } else {
    // past_due, unpaid, incomplete, paused, canceled →
    // понижаем до FREE, не удаляем данные, но ограничиваем квоту
    subscriptionTier  = "FREE";
    storageLimitBytes = STORAGE_LIMITS.FREE;
  }

  // Ищем пользователя по stripeSubscriptionId (не по userId из metadata —
  // это надёжнее при ручных изменениях подписки в Dashboard)
  const updated = await prisma.user.updateMany({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      subscriptionStatus,
      subscriptionTier,
      storageLimitBytes,
      stripePriceId: priceId,
      subscriptionPeriodEnd: new Date((subscription as any).current_period_end * 1000),
      cancelAtPeriodEnd: (subscription as any).cancel_at_period_end,
    },
  });

  if (updated.count === 0) {
    console.warn(
      `[Stripe Webhook] customer.subscription.updated: пользователь с sub=${subscription.id} не найден`
    );
    return;
  }

  console.log(
    `[Stripe Webhook] Подписка обновлена: sub=${subscription.id} ` +
    `status=${subscriptionStatus} tier=${subscriptionTier}`
  );
}

/**
 * `customer.subscription.deleted`
 *
 * Подписка полностью отменена (истёк период, ручная отмена).
 * Откатываем пользователя на FREE, сбрасываем лимит хранилища до 2 GB.
 *
 * Идентификация: по `stripeSubscriptionId`.
 */
async function handleSubscriptionDeleted(
  subscription: Stripe.Subscription
): Promise<void> {
  const updated = await prisma.user.updateMany({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      subscriptionTier:     "FREE",
      subscriptionStatus:   "CANCELED",
      stripeSubscriptionId: null,
      storageLimitBytes:    STORAGE_LIMITS.FREE,
    },
  });

  if (updated.count === 0) {
    console.warn(
      `[Stripe Webhook] customer.subscription.deleted: пользователь с sub=${subscription.id} не найден`
    );
    return;
  }

  console.log(
    `[Stripe Webhook] Подписка отменена, откат на FREE: sub=${subscription.id}`
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Определяет тариф по Stripe Price ID.
 * Сравнивает с переменными окружения STRIPE_PRO_PRICE_ID и STRIPE_STUDIO_PRICE_ID.
 * Фоллбэк: FREE (не блокируем пользователя при неизвестном priceId).
 */
function resolveTierByPriceId(priceId: string | undefined, planMeta?: string): string {
  const meta = planMeta?.toUpperCase();
  if (meta === "STUDIO" || meta === "PRO") return meta;
  if (!priceId) return "FREE";
  if (priceId === process.env.STRIPE_PRO_PRICE_ID)    return "PRO";
  if (priceId === process.env.STRIPE_STUDIO_PRICE_ID) return "STUDIO";

  console.warn(`[Stripe Webhook] Неизвестный priceId: ${priceId}, фоллбэк на FREE`);
  return "FREE";
}
