/** @type {import('next').NextConfig} */

const isProd = process.env.NODE_ENV === "production";

/**
 * Хосты S3/R2. Браузер грузит оригиналы НАПРЯМУЮ по presigned URL (forcePathStyle: false →
 * виртуальный хост `<bucket>.<endpoint-host>`), поэтому они должны быть в connect-src,
 * а публичный CDN-домен — ещё и в img-src.
 */
function storageOrigins() {
  const out = new Set();
  try {
    if (process.env.S3_ENDPOINT && process.env.S3_BUCKET_NAME) {
      const { protocol, host } = new URL(process.env.S3_ENDPOINT);
      out.add(`${protocol}//${host}`);
      out.add(`${protocol}//${process.env.S3_BUCKET_NAME}.${host}`);
    }
  } catch {
    /* некорректный S3_ENDPOINT (например, шаблон из .env.example) — пропускаем */
  }
  try {
    if (process.env.S3_PUBLIC_DOMAIN) out.add(new URL(process.env.S3_PUBLIC_DOMAIN).origin);
  } catch {
    /* ignore */
  }
  return [...out];
}

const storage = storageOrigins();

// CSP для HTML-страниц.
// Next.js без nonce вставляет inline-скрипты гидратации, поэтому 'unsafe-inline' в script-src
// неизбежен. Строгий nonce-вариант требует генерации nonce в middleware и переводит все страницы
// в динамический рендеринг — это осознанно НЕ включено. 'unsafe-eval' нужен только dev-серверу.
const pageCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://images.unsplash.com ${storage.join(" ")}`.trim(),
  `connect-src 'self' ${storage.join(" ")}`.trim(),
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

// JSON API ничего не рендерит и не грузит → запрещаем вообще всё.
const apiCsp = "default-src 'none'; frame-ancestors 'none'";

// CSP_REPORT_ONLY=1 — безопасная выкатка: нарушения только пишутся в консоль браузера, ничего не блокируется.
const cspHeaderName =
  process.env.CSP_REPORT_ONLY === "1"
    ? "Content-Security-Policy-Report-Only"
    : "Content-Security-Policy";

const baseHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

const nextConfig = {
  // Строгий режим React
  reactStrictMode: true,
  // Не светим версию фреймворка в заголовке X-Powered-By
  poweredByHeader: false,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [...baseHeaders, { key: cspHeaderName, value: pageCsp }],
      },
      {
        // CORS здесь НЕ настраивается: Access-Control-Allow-Origin должен эхо-возвращать
        // конкретный разрешённый origin (+ Vary: Origin), а статический конфиг на это не способен.
        // Динамический CORS и отсечение чужих origin (в т.ч. на OPTIONS) — в src/middleware.ts.
        source: "/api/:path*",
        headers: [
          { key: cspHeaderName, value: apiCsp },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
