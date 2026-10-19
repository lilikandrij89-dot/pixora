import { NextRequest, NextResponse } from "next/server";
import {
  CORS_ALLOWED_HEADERS,
  CORS_ALLOWED_METHODS,
  UNSAFE_METHODS,
  getClientIp,
  isAllowedOrigin,
  isBlockedUserAgent,
} from "@/lib/security/config";
import { verifyAuthToken } from "@/lib/security/jwt-edge";
import { securityLog } from "@/lib/security/log";
import { checkRateLimit } from "@/lib/security/rate-limit";

/**
 * Edge-слой: отсекает мусор ДО запуска serverless-функций.
 * Порядок (от дешёвого к дорогому):
 *   1. User-Agent (пустой / известные сканеры)  → 403
 *   2. Origin allowlist (CORS + CSRF)           → 403
 *   3. Rate limit (Upstash, sliding window)     → 429
 *   4. Ответ на preflight OPTIONS               → 204
 *   5. Аутентификация /admin и /api/admin       → 401 / redirect
 *
 * ВАЖНО: middleware — не граница безопасности. Авторизация и проверка владения
 * ресурсом повторно выполняются в route handlers (requireAuth / secureRoute).
 */

const COOKIE_NAME = "pixora_token";

const log = securityLog;

function deny(status: number, error: string, extra?: Record<string, string>): NextResponse {
  return NextResponse.json(
    { error },
    {
      status,
      headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extra },
    }
  );
}

function applyCors(res: NextResponse, origin: string | null): NextResponse {
  if (!origin) return res;
  res.headers.set("Access-Control-Allow-Origin", origin); // конкретный origin, никогда "*"
  res.headers.set("Access-Control-Allow-Credentials", "true");
  res.headers.append("Vary", "Origin");
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith("/api/");
  const method = req.method;
  const ip = getClientIp(req.headers);

  // Stripe-вебхук: подлинность гарантирует проверка подписи в самом обработчике.
  // IP-лимиты/CORS к серверным вызовам Stripe не применимы.
  if (pathname.startsWith("/api/webhooks/")) return NextResponse.next();

  // 1. Боты
  if (isBlockedUserAgent(req.headers.get("user-agent"))) {
    log("blocked_user_agent", { ip, path: pathname, ua: req.headers.get("user-agent") ?? null });
    return deny(403, "Forbidden");
  }

  // 2. Origin (CORS + CSRF). Заголовок Origin браузер ставит сам и подделать из JS нельзя.
  const origin = req.headers.get("origin");
  if (isApi && origin && !isAllowedOrigin(origin, req.nextUrl.origin)) {
    log("blocked_origin", { ip, path: pathname, method, origin });
    return deny(403, "Origin not allowed");
  }

  // 3. Rate limit
  if (isApi) {
    const rl = await checkRateLimit(ip, pathname);
    if (rl && !rl.allowed) {
      const retryAfter = Math.max(1, Math.ceil((rl.reset - Date.now()) / 1000));
      log("rate_limited", { ip, path: pathname, method });
      return applyCors(
        deny(429, "Too many requests", {
          "Retry-After": String(retryAfter),
          "X-RateLimit-Limit": String(rl.limit),
          "X-RateLimit-Remaining": "0",
        }),
        origin
      );
    }
  }

  // 4. Preflight — отвечаем на Edge, до функции дело не доходит
  if (isApi && method === "OPTIONS") {
    if (!origin) return deny(403, "Forbidden"); // preflight без Origin — не браузер
    const res = new NextResponse(null, { status: 204 });
    res.headers.set("Access-Control-Allow-Methods", CORS_ALLOWED_METHODS);
    res.headers.set("Access-Control-Allow-Headers", CORS_ALLOWED_HEADERS);
    res.headers.set("Access-Control-Max-Age", "600");
    return applyCors(res, origin);
  }

  // CSRF-страховка для запросов без Origin: браузер сообщает cross-site через Sec-Fetch-Site
  if (isApi && !origin && UNSAFE_METHODS.has(method)) {
    if (req.headers.get("sec-fetch-site") === "cross-site") {
      log("blocked_cross_site", { ip, path: pathname, method });
      return deny(403, "Forbidden");
    }
  }

  // 5. Перенаправлення вже авторизованих користувачів зі сторінок /login та /register
  if (pathname === "/login" || pathname === "/register") {
    const token = req.cookies.get(COOKIE_NAME)?.value;
    const claims = token ? await verifyAuthToken(token) : null;
    if (claims) {
      const redirectUrl = req.nextUrl.searchParams.get("redirect") || "/admin/galleries";
      return NextResponse.redirect(new URL(redirectUrl, req.url));
    }
  }

  // 6. Аутентифікація адмінки
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const token = req.cookies.get(COOKIE_NAME)?.value;
    const claims = token ? await verifyAuthToken(token) : null;

    if (!claims) {
      if (pathname.startsWith("/api/admin")) {
        return applyCors(deny(401, "Unauthorized"), origin);
      }
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  // 7. Subdomain Multi-tenancy (наприклад: ivanov.pixora.com або ivanov.localhost:3000)
  const host = req.headers.get("host") || "";
  const hostname = host.split(":")[0].toLowerCase();
  const isCustomSubdomain =
    (hostname.endsWith(".pixora.com") && !hostname.startsWith("www.") && !hostname.startsWith("api.") && !hostname.startsWith("admin.") && !hostname.startsWith("app.")) ||
    (hostname.endsWith(".localhost") && !hostname.startsWith("www.") && !hostname.startsWith("api."));

  if (isCustomSubdomain && !isApi && !pathname.startsWith("/admin") && !pathname.startsWith("/login") && !pathname.startsWith("/register")) {
    const subdomain = hostname.split(".")[0];
    if (subdomain && subdomain !== "pixora" && subdomain !== "localhost") {
      const url = req.nextUrl.clone();
      url.pathname = `/${subdomain}${pathname === "/" ? "" : pathname}`;
      return applyCors(NextResponse.rewrite(url), origin);
    }
  }

  return applyCors(NextResponse.next(), origin);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static assets:
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)",
  ],
};
