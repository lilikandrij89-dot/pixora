import { NextRequest, NextResponse } from "next/server";
import { z, ZodError, ZodObject, ZodRawShape } from "zod";
import { ApiError, handleApiError } from "@/lib/api-error";
import { requireAuth, type BillingUser } from "@/lib/guards";
import { getClientIp, isAllowedOrigin, UNSAFE_METHODS } from "@/lib/security/config";
import { securityLog } from "@/lib/security/log";

/**
 * Универсальный враппер для Route Handlers (App Router).
 *
 * Порядок работы:
 *   1. Defense-in-depth проверка Origin / Sec-Fetch-Site (CSRF) — на случай, если middleware обошли
 *   2. Аутентификация (JWT из HttpOnly cookie или Bearer) — ДО валидации, чтобы аноним не изучал схемы
 *   3. Строгая валидация params → query → body (любой лишний ключ = 400)
 *   4. Вызов handler с типизированным, уже безопасным контекстом
 *   5. Единая обработка ошибок
 *
 * Любой сбой валидации → 400 + security-алерт в логах (без значений, только пути и коды).
 */

type StrictObject = ZodObject<ZodRawShape>;
type Infer<S extends StrictObject | undefined> = S extends StrictObject ? z.infer<S> : undefined;

export interface SecureContext<
  A extends "required" | "none",
  P extends StrictObject | undefined,
  Q extends StrictObject | undefined,
  B extends StrictObject | undefined,
> {
  req: NextRequest;
  ip: string;
  user: A extends "required" ? BillingUser : null;
  params: Infer<P>;
  query: Infer<Q>;
  body: Infer<B>;
}

interface SecureRouteOptions<
  A extends "required" | "none",
  P extends StrictObject | undefined,
  Q extends StrictObject | undefined,
  B extends StrictObject | undefined,
> {
  /** "required" — нужна сессия; "none" — публичный роут (укажите явно, дефолта нет) */
  auth: A;
  params?: P;
  query?: Q;
  body?: B;
  /** Максимальный размер JSON-тела, байт (по умолчанию 100 КБ) */
  maxBodyBytes?: number;
  handler: (ctx: SecureContext<A, P, Q, B>) => Promise<Response>;
}

type Issue = { path: string; code: string };

class RequestRejected extends Error {
  constructor(
    public readonly status: number,
    public readonly reason: string,
    public readonly issues: Issue[] = []
  ) {
    super(reason);
  }
}

const DEFAULT_MAX_BODY = 100 * 1024;

// ── Helpers ──────────────────────────────────────────────────────────────────

function issuesOf(error: ZodError): Issue[] {
  return error.issues.slice(0, 20).map((i) => ({ path: i.path.join("."), code: i.code }));
}

/** .strict(): неизвестные ключи (в т.ч. __proto__, mass-assignment) → ошибка, а не молчаливое отбрасывание. */
function parseStrict<S extends StrictObject>(
  schema: S,
  input: unknown,
  where: "params" | "query" | "body"
): z.infer<S> {
  const result = schema.strict().safeParse(input);
  if (!result.success) {
    throw new RequestRejected(400, `invalid_${where}`, issuesOf(result.error));
  }
  return result.data;
}

function assertTrustedOrigin(req: NextRequest): void {
  if (!UNSAFE_METHODS.has(req.method)) return;
  const origin = req.headers.get("origin");
  if (origin) {
    if (!isAllowedOrigin(origin, req.nextUrl.origin)) throw new RequestRejected(403, "origin_not_allowed");
  } else if (req.headers.get("sec-fetch-site") === "cross-site") {
    throw new RequestRejected(403, "cross_site_request");
  }
}

function parseQuery(req: NextRequest): Record<string, string> {
  const keys = [...req.nextUrl.searchParams.keys()];
  // HTTP Parameter Pollution: ?id=a&id=b
  if (new Set(keys).size !== keys.length) {
    throw new RequestRejected(400, "duplicate_query_params");
  }
  return Object.fromEntries(req.nextUrl.searchParams);
}

async function readJsonBody(req: NextRequest, maxBytes: number): Promise<unknown> {
  // Обязательный application/json: заставляет браузер слать CORS-preflight, а form-based CSRF отсекается
  if (!/^application\/json\s*(;|$)/i.test(req.headers.get("content-type") ?? "")) {
    throw new RequestRejected(415, "unsupported_media_type");
  }
  if (Number(req.headers.get("content-length") ?? 0) > maxBytes) {
    throw new RequestRejected(413, "payload_too_large");
  }
  const text = await req.text();
  if (Buffer.byteLength(text) > maxBytes) throw new RequestRejected(413, "payload_too_large");
  try {
    return JSON.parse(text);
  } catch {
    throw new RequestRejected(400, "malformed_json");
  }
}

function reject(e: RequestRejected): NextResponse {
  const body =
    e.status === 400
      ? { error: "Bad Request", code: e.reason, issues: e.issues }
      : { error: e.status === 413 ? "Payload Too Large" : e.status === 415 ? "Unsupported Media Type" : "Forbidden" };
  return NextResponse.json(body, { status: e.status });
}

// ── Wrapper ──────────────────────────────────────────────────────────────────

export function secureRoute<
  A extends "required" | "none",
  P extends StrictObject | undefined = undefined,
  Q extends StrictObject | undefined = undefined,
  B extends StrictObject | undefined = undefined,
>(options: SecureRouteOptions<A, P, Q, B>) {
  return async (
    req: NextRequest,
    routeCtx: { params: Promise<Record<string, string | string[] | undefined>> }
  ): Promise<Response> => {
    const ip = getClientIp(req.headers);
    const path = req.nextUrl.pathname;
    let userId: string | null = null;

    try {
      // 1. CSRF (defense in depth)
      assertTrustedOrigin(req);

      // 2. Аутентификация
      const user = options.auth === "required" ? await requireAuth(req) : null;
      userId = user?.id ?? null;

      // 3. Валидация
      const rawParams = routeCtx?.params ? await routeCtx.params : {};
      const params = options.params ? parseStrict(options.params, rawParams, "params") : undefined;
      const query = options.query ? parseStrict(options.query, parseQuery(req), "query") : undefined;

      let body: unknown = undefined;
      if (options.body) {
        body = parseStrict(options.body, await readJsonBody(req, options.maxBodyBytes ?? DEFAULT_MAX_BODY), "body");
      } else if (UNSAFE_METHODS.has(req.method) && Number(req.headers.get("content-length") ?? 0) > 0) {
        // Тело пришло, а роут его не ожидает
        throw new RequestRejected(400, "unexpected_body");
      }

      // 4. Бизнес-логика
      return await options.handler({
        req,
        ip,
        user: user as SecureContext<A, P, Q, B>["user"],
        params: params as Infer<P>,
        query: query as Infer<Q>,
        body: body as Infer<B>,
      });
    } catch (error) {
      if (error instanceof RequestRejected) {
        securityLog("request_rejected", {
          ip,
          userId,
          method: req.method,
          path,
          status: error.status,
          reason: error.reason,
          issues: error.issues,
        });
        return reject(error);
      }
      // Zod, брошенный уже внутри handler, — тоже невалидный ввод, а не 500
      if (error instanceof ZodError) {
        securityLog("request_rejected", {
          ip,
          userId,
          method: req.method,
          path,
          status: 400,
          reason: "invalid_input_in_handler",
          issues: issuesOf(error),
        });
        return NextResponse.json({ error: "Bad Request", code: "invalid_input" }, { status: 400 });
      }
      if (error instanceof ApiError && (error.statusCode === 401 || error.statusCode === 403)) {
        securityLog("access_denied", { ip, userId, method: req.method, path, status: error.statusCode });
      }
      return handleApiError(error);
    }
  };
}
