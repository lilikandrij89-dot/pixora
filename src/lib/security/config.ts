/**
 * Общая конфигурация безопасности. Модуль edge-безопасный:
 * не импортирует prisma / bcrypt / node:crypto — его используют и middleware, и route handlers.
 */

const isProd = process.env.NODE_ENV === "production";

// ─────────────────────────────────────────────────────────────────────────────
// Client IP
// ─────────────────────────────────────────────────────────────────────────────

/**
 * В Next.js 15 `request.ip` удалён. На Vercel платформа САМА перезаписывает
 * `x-real-ip` / `x-forwarded-for`, поэтому им можно доверять. При self-hosting
 * доверять этим заголовкам можно только за собственным reverse-proxy.
 *
 * IPv6 сворачивается до /64: у атакующего обычно целая подсеть /64, и ротация
 * адресов внутри неё иначе полностью обходила бы лимиты.
 */
export function getClientIp(headers: Headers): string {
  const raw =
    headers.get("x-real-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  return raw.includes(":") ? ipv6Prefix64(raw) : raw;
}

function ipv6Prefix64(ip: string): string {
  const clean = ip.split("%")[0].toLowerCase(); // убираем zone id
  const [head, tail = ""] = clean.split("::");
  const headParts = head ? head.split(":") : [];
  const tailParts = tail ? tail.split(":") : [];
  const missing = clean.includes("::") ? 8 - headParts.length - tailParts.length : 0;
  const full = [...headParts, ...Array(Math.max(missing, 0)).fill("0"), ...tailParts];
  return full.slice(0, 4).join(":") + "::/64";
}

// ─────────────────────────────────────────────────────────────────────────────
// Bots / User-Agent
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Известные сканеры уязвимостей и атакующие тулзы.
 * Это снижение шума, а НЕ защита: User-Agent подделывается тривиально.
 * Общие HTTP-клиенты (curl, python-requests, Go-http-client) намеренно не блокируются —
 * ими пользуются легитимные интеграции.
 */
const MALICIOUS_UA =
  /(sqlmap|nikto|nmap|masscan|acunetix|nessus|openvas|wpscan|dirbuster|gobuster|ffuf|wfuzz|havij|zgrab|netsparker|metasploit|hydra|w3af|arachni|nuclei|jaeles|burpcollaborator|libwww-perl|morfeus|zmeu)/i;

export function isBlockedUserAgent(ua: string | null): boolean {
  if (!ua || ua.trim().length === 0) return true;
  return MALICIOUS_UA.test(ua);
}

// ─────────────────────────────────────────────────────────────────────────────
// CORS / CSRF origins
// ─────────────────────────────────────────────────────────────────────────────

function toOrigin(value: string): string | null {
  const v = value.trim();
  if (!v || v === "*" || v === "null") return null; // wildcard и opaque origin — никогда
  try {
    return new URL(v).origin;
  } catch {
    return null;
  }
}

let cachedOrigins: Set<string> | null = null;

/**
 * Разрешённые origin'ы фронтенда:
 *   CORS_ALLOWED_ORIGINS (через запятую) + NEXT_PUBLIC_APP_URL.
 * localhost-адреса добавлены явно для удобства локальной разработки.
 */
export function getAllowedOrigins(): Set<string> {
  if (cachedOrigins) return cachedOrigins;

  const list = (process.env.CORS_ALLOWED_ORIGINS ?? "").split(",");
  if (process.env.NEXT_PUBLIC_APP_URL) list.push(process.env.NEXT_PUBLIC_APP_URL);
  
  // Добавляем локальные порты всегда, чтобы избежать проблем с CORS на Vercel-деплоях при локальном тестировании
  list.push("http://localhost:3000", "http://localhost:5173", "http://localhost:8443");

  cachedOrigins = new Set(list.map(toOrigin).filter((o): o is string => o !== null));
  return cachedOrigins;
}

/** origin разрешён, если он в whitelist или совпадает с origin самого приложения. */
export function isAllowedOrigin(origin: string, selfOrigin?: string): boolean {
  return origin === selfOrigin || getAllowedOrigins().has(origin);
}

export const CORS_ALLOWED_METHODS = "GET,POST,PUT,PATCH,DELETE,OPTIONS";
export const CORS_ALLOWED_HEADERS = "Content-Type, Authorization, Accept";

export const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
