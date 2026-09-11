import Stripe from "stripe";

// ─────────────────────────────────────────────────────────────────────────────
// Stripe Client Singleton
// ─────────────────────────────────────────────────────────────────────────────

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("Переменная окружения STRIPE_SECRET_KEY не задана");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-06-20",
  // Указываем явно чтобы избежать неожиданной смены версии при обновлении SDK
  typescript: true,
});

// ─────────────────────────────────────────────────────────────────────────────
// Plan Configuration
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Конфигурация тарифных планов.
 * priceId берётся из env — создаются вручную в Stripe Dashboard.
 * storageLimitBytes хранится в BigInt (PostgreSQL bigint).
 */
export const PLANS = {
  PRO: {
    name: "Pro",
    priceId: process.env.STRIPE_PRO_PRICE_ID ?? "",
    storageLimitBytes: BigInt(100) * BigInt(1024 * 1024 * 1024), // 100 GB
  },
  STUDIO: {
    name: "Studio",
    priceId: process.env.STRIPE_STUDIO_PRICE_ID ?? "",
    storageLimitBytes: BigInt(1000) * BigInt(1024 * 1024 * 1024), // 1 TB
  },
} as const;

export type PlanKey = keyof typeof PLANS;

// ─────────────────────────────────────────────────────────────────────────────
// FREE tier defaults (не является Stripe-планом — используется при отмене)
// ─────────────────────────────────────────────────────────────────────────────

export const FREE_STORAGE_LIMIT_BYTES = BigInt(2) * BigInt(1024 * 1024 * 1024); // 2 GB

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Маппинг Stripe subscription status → наш SubscriptionStatus enum.
 * Stripe может вернуть статусы которых нет в нашей схеме — возвращаем ACTIVE
 * как безопасный фоллбэк (не блокируем пользователя при неизвестном статусе).
 */
export function mapStripeStatus(
  stripeStatus: Stripe.Subscription["status"]
): string {
  const map: Record<Stripe.Subscription["status"], string> = {
    active:            "ACTIVE",
    past_due:          "PAST_DUE",
    canceled:          "CANCELED",
    incomplete:        "INCOMPLETE",
    incomplete_expired:"CANCELED",
    trialing:          "TRIALING",
    unpaid:            "PAST_DUE",
    paused:            "PAST_DUE",
  };
  return map[stripeStatus] ?? "ACTIVE";
}

/**
 * Возвращает конфигурацию плана по его ключу или null если план неизвестен.
 */
export function getPlanByKey(key: string): (typeof PLANS)[PlanKey] | null {
  if (key in PLANS) {
    return PLANS[key as PlanKey];
  }
  return null;
}
