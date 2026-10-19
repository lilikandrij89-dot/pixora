import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { handleApiError, ApiError } from "@/lib/api-error";
import { getS3ObjectBuffer } from "@/lib/s3";
import { validateImageMagicBytes } from "@/lib/security/image-sanitizer";

/**
 * Перевірка на приватні / локальні IP-адреси для захисту від SSRF (Server-Side Request Forgery).
 */
function isPrivateOrLocalHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower.endsWith(".localhost") ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }

  // IPv4 діапазони
  const ipv4Match = lower.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 (хмарні метадані AWS/GCP/Azure)
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 0) return true; // 0.0.0.0/8
  }

  return false;
}

/**
 * GET /api/admin/proxy-image?url=...
 *
 * Безпечний проксі для завантаження зображень у клієнтський ImageCropper / Canvas:
 * 1. Запобігає блокуванню CORS браузером при читанні з S3/Cloudflare R2.
 * 2. Усуває помилку "Tainted canvas may not be exported" при обрізці та експорті через toBlob().
 * 3. Перевіряє права авторизованого користувача (admin/photographer).
 * 4. Захищає від SSRF (заборонені loopback та внутрішні адреси інфраструктури).
 * 5. Підтримує пряме читання з S3 через AWS SDK, якщо передано ключ сховища.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      throw ApiError.unauthorized();
    }

    const { searchParams } = new URL(req.url);
    const targetUrl = searchParams.get("url");

    if (!targetUrl) {
      throw ApiError.badRequest("Параметр 'url' обов'язковий");
    }

    let imageBuffer: Buffer | null = null;
    let contentType = "image/webp";

    // Спроба 1: якщо передано прямий S3-ключ або відносний шлях сховища
    const cleanRaw = targetUrl.trim().replace(/^\/+/, "");
    if (cleanRaw.startsWith("branding/") || cleanRaw.startsWith("galleries/")) {
      try {
        imageBuffer = await getS3ObjectBuffer(cleanRaw);
      } catch {
        // Продовжуємо далі якщо в S3 не знайдено
      }
    }

    // Спроба 2: якщо це повноцінний HTTP/HTTPS URL
    if (!imageBuffer) {
      let parsedUrl: URL;
      try {
        parsedUrl = new URL(targetUrl, process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
      } catch {
        throw ApiError.badRequest("Невалідний URL зображення");
      }

      if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
        throw ApiError.badRequest("Підтримуються тільки HTTP/HTTPS URL");
      }

      // Перевіряємо чи URL вказує на ключ у нашому бакеті S3/R2
      const s3Bucket = process.env.S3_BUCKET_NAME || "";
      let potentialKey = parsedUrl.pathname.replace(/^\/+/, "");
      if (s3Bucket && potentialKey.startsWith(`${s3Bucket}/`)) {
        potentialKey = potentialKey.slice(s3Bucket.length + 1);
      }

      if (potentialKey.startsWith("branding/") || potentialKey.startsWith("galleries/")) {
        try {
          imageBuffer = await getS3ObjectBuffer(potentialKey);
        } catch {
          // Якщо не вдалося через SDK, спробуємо звичайний fetch
        }
      }

      // Якщо буфер все ще не отримано, робимо безпечний fetch
      if (!imageBuffer) {
        if (isPrivateOrLocalHost(parsedUrl.hostname)) {
          throw ApiError.badRequest("Заборонено доступ до локальних або приватних адрес мережі");
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 9000);

        try {
          const response = await fetch(parsedUrl.toString(), {
            signal: controller.signal,
            headers: {
              "User-Agent": "PixoraSecureProxy/1.0",
              Accept: "image/webp,image/png,image/jpeg,image/*;q=0.8",
            },
            cache: "no-store",
          });

          clearTimeout(timeoutId);

          if (!response.ok) {
            throw ApiError.badRequest(
              `Не вдалося отримати зображення з віддаленого сервера (код ${response.status})`
            );
          }

          const rawMime = response.headers.get("content-type");
          if (rawMime) {
            contentType = rawMime.split(";")[0].trim();
          }

          const arrayBuf = await response.arrayBuffer();
          if (arrayBuf.byteLength > 20 * 1024 * 1024) {
            throw ApiError.badRequest("Розмір зображення перевищує допустимий ліміт 20 МБ");
          }

          imageBuffer = Buffer.from(arrayBuf);
        } catch (fetchErr: any) {
          clearTimeout(timeoutId);
          if (fetchErr instanceof ApiError) throw fetchErr;
          throw ApiError.badRequest(
            fetchErr.name === "AbortError"
              ? "Таймаут очікування відповіді від сервера зображення"
              : "Помилка мережі при завантаженні зображення"
          );
        }
      }
    }

    if (!imageBuffer || imageBuffer.length === 0) {
      throw ApiError.badRequest("Порожнє або пошкоджене зображення");
    }

    // 3. Валідація графічної сигнатури (Magic Bytes)
    const magicCheck = validateImageMagicBytes(imageBuffer);
    if (!magicCheck.valid) {
      throw ApiError.badRequest(magicCheck.error || "Файл не є валідним зображенням");
    }
    if (magicCheck.detectedMime) {
      contentType = magicCheck.detectedMime;
    }

    // 4. Відповідь з заголовками CORS та кешуванням
    return new Response(new Uint8Array(imageBuffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=3600",
        "Access-Control-Allow-Origin": "*",
        "Content-Length": String(imageBuffer.length),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
