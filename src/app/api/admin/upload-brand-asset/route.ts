import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { uploadBufferToS3, getPublicUrl, getPresignedViewUrl } from "@/lib/s3";
import { handleApiError, ApiError } from "@/lib/api-error";
import {
  validateImageMagicBytes,
  sanitizeAndReencodeImage,
  generateSafeStorageKey,
  MAX_BRAND_ASSET_SIZE,
} from "@/lib/security/image-sanitizer";

/**
 * POST /api/admin/upload-brand-asset
 *
 * Безпечне завантаження аватара або логотипу фотографа:
 * 1. Аутентифікація поточного користувача.
 * 2. Перевірка ліміту розміру (до 10 МБ).
 * 3. Перевірка сигнатури файлу (Magic Bytes) — блокує замасковані виконувані файли (PHP, JS, Shell, EXE).
 * 4. Глибока санітизація та ре-енкодинг через Sharp (очищення всіх EXIF, IPTC, XMP метаданих).
 * 5. Ізольований S3-шлях з генерацією випадкового UUID (захист від Path Traversal).
 * 6. Оновлення запису користувача в БД.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) throw ApiError.unauthorized();

    let type: "avatar" | "logo" = "avatar";
    let fileBuffer: Buffer | null = null;

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const rawType = formData.get("type") as string;
      const file = formData.get("file") as File | null;

      if (!file) {
        throw ApiError.badRequest("Файл зображення обов'язковий");
      }
      if (rawType === "avatar" || rawType === "logo") {
        type = rawType;
      } else {
        throw ApiError.badRequest("Невірний тип брендового ресурсу (тільки avatar або logo)");
      }

      if (file.size > MAX_BRAND_ASSET_SIZE) {
        throw ApiError.badRequest("Розмір файлу перевищує ліміт 10 МБ");
      }

      const arrayBuffer = await file.arrayBuffer();
      fileBuffer = Buffer.from(arrayBuffer);
    } else {
      // JSON payload (підтримка Base64 dataURL або JSON direct upload)
      const body = await req.json();
      const { type: rawType, dataUrl, base64 } = body;

      if (rawType === "avatar" || rawType === "logo") {
        type = rawType;
      } else {
        throw ApiError.badRequest("Невірний тип брендового ресурсу (тільки avatar або logo)");
      }

      const rawContent = dataUrl || base64;
      if (!rawContent || typeof rawContent !== "string") {
        throw ApiError.badRequest("Не передано вміст зображення (dataUrl або base64)");
      }

      // Витягуємо чистий base64
      const base64Data = rawContent.replace(/^data:image\/[a-z0-9-+.]+;base64,/, "");
      fileBuffer = Buffer.from(base64Data, "base64");

      if (fileBuffer.length > MAX_BRAND_ASSET_SIZE) {
        throw ApiError.badRequest("Розмір файлу перевищує ліміт 10 МБ");
      }
    }

    if (!fileBuffer || fileBuffer.length === 0) {
      throw ApiError.badRequest("Порожній файл або помилка читання");
    }

    // 1. Валідація сигнатури (Magic Bytes)
    const magicCheck = validateImageMagicBytes(fileBuffer);
    if (!magicCheck.valid) {
      throw ApiError.badRequest(magicCheck.error || "Небезпечний або невалідний формат файлу");
    }

    // 2. Глибока санітизація та ре-енкодинг через Sharp
    const sanitized = await sanitizeAndReencodeImage(fileBuffer, {
      maxWidth: type === "avatar" ? 512 : 800,
      maxHeight: type === "avatar" ? 512 : 400,
      format: type === "avatar" ? "webp" : "png",
      preserveAlpha: true,
      quality: type === "avatar" ? 88 : 95,
    });

    // 3. Ізольований ключ у сховищі
    const key = generateSafeStorageKey(type, user.id, sanitized.format);

    // 4. Завантаження чистого буфера в S3
    await uploadBufferToS3(sanitized.buffer, key, sanitized.mimeType);

    // 5. Публічний URL та оновлення профілю
    const publicUrl = getPublicUrl(key) ?? (await getPresignedViewUrl(key).catch(() => null));

    if (type === "avatar") {
      await prisma.user.update({
        where: { id: user.id },
        data: { avatarUrl: publicUrl },
      });
    } else {
      await prisma.user.update({
        where: { id: user.id },
        data: { logoUrl: publicUrl },
      });
    }

    return NextResponse.json({
      success: true,
      publicUrl,
      key,
      width: sanitized.width,
      height: sanitized.height,
      size: sanitized.size,
      format: sanitized.format,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
