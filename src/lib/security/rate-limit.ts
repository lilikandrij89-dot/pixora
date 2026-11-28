import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/**
 * Распределённый rate limit для Edge (Upstash Redis по REST, sliding window).
 * In-memory Map на Vercel бесполезен: каждый инстанс/isolate имеет своё состояние.
 *
 * Vercel KV закрыт — Redis подключается через Vercel Marketplace (Upstash).
 * Интеграция выдаёт KV_REST_API_URL/TOKEN, ручная настройка — UPSTASH_REDIS_REST_URL/TOKEN.
 */

type RuleName = "global" | "auth" | "upload";

interface Rule {
  limiter: Ratelimit;
  /** true → при недоступности Redis запрос блокируется (для brute-force-критичных путей) */
  failClosed: boolean;
}

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

export const isRateLimitConfigured = Boolean(url && token);

const redis = isRateLimitConfigured ? new Redis({ url: url!, token: token! }) : null;

function make(prefix: string, requests: number, window: `${number} ${"s" | "m"}`): Ratelimit {
  return new Ratelimit({
    redis: redis!,
    limiter: Ratelimit.slidingWindow(requests, window),
    prefix: `pixora:rl:${prefix}`,
    // Повторные запросы заблокированного IP отсекаются из памяти isolate без обращения к Redis
    ephemeralCache: new Map(),
    // Если Redis не ответил за 1.5с — запрос пропускается (fail-open), чтобы не положить API
    timeout: 1500,
    analytics: false,
  });
}

const rules: Record<RuleName, Rule> | null = redis
  ? {
      // Базовый лимит из ТЗ: 15 запросов / 10 секунд на IP
      global: { limiter: make("global", 15, "10 s"), failClosed: false },
      // Брутфорс логина/регистрации: 5 попыток в минуту на IP
      auth: { limiter: make("auth", 5, "60 s"), failClosed: true },
      // Загрузка фото шлёт десятки запросов (upload-url + confirm на каждый файл),
      // поэтому у неё отдельный, более высокий лимит вместо global
      upload: { limiter: make("upload", 100, "10 s"), failClosed: false },
    }
  : null;

/** Какие правила применяются к пути. Первое совпадение «override» заменяет global. */
function rulesFor(pathname: string): RuleName[] {
  if (pathname === "/api/auth/login" || pathname === "/api/auth/register") {
    return ["global", "auth"];
  }
  if (/^\/api\/admin\/galleries\/[^/]+\/photos(\/|$)/.test(pathname)) {
    return ["upload"];
  }
  return ["global"];
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  /** Unix ms, когда окно освободится */
  reset: number;
}

/**
 * Проверяет все применимые правила. `allowed=false`, если хотя бы одно отказало.
 * Возвращает null, если лимитер не сконфигурирован (локальная разработка).
 */
let hasLoggedUnconfigured = false;

export async function checkRateLimit(
  ip: string,
  pathname: string
): Promise<RateLimitResult | null> {
  if (!rules) {
    if (process.env.NODE_ENV === "production" && !hasLoggedUnconfigured) {
      hasLoggedUnconfigured = true;
      console.warn(
        JSON.stringify({
          event: "security.rate_limit_unconfigured",
          level: "warn",
          message: "Upstash Redis is not configured; rate limiting is disabled.",
        })
      );
    }
    return null;
  }

  const names = rulesFor(pathname);
  const results = await Promise.all(
    names.map(async (name) => {
      const rule = rules[name];
      try {
        return { name, res: await rule.limiter.limit(`${name}:${ip}`), failed: false };
      } catch (error) {
        console.error(
          JSON.stringify({
            event: "security.rate_limit_backend_error",
            level: "error",
            rule: name,
            error: error instanceof Error ? error.message : "unknown",
          })
        );
        return { name, res: null, failed: true };
      }
    })
  );

  let worst: RateLimitResult = { allowed: true, limit: 0, remaining: Infinity, reset: 0 };
  for (const { name, res, failed } of results) {
    if (failed) {
      if (rules[name].failClosed) {
        return { allowed: false, limit: 0, remaining: 0, reset: Date.now() + 10_000 };
      }
      continue;
    }
    if (!res) continue;
    if (!res.success) {
      return { allowed: false, limit: res.limit, remaining: 0, reset: res.reset };
    }
    if (res.remaining < worst.remaining) {
      worst = { allowed: true, limit: res.limit, remaining: res.remaining, reset: res.reset };
    }
  }
  return worst;
}
