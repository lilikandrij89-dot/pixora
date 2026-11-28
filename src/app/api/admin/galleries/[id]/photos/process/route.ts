import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireGalleryOwner } from "@/lib/guards";
import { getS3ObjectBuffer, deleteS3Object } from "@/lib/s3";
import { processAndSavePreview } from "@/lib/image-processing";
import { prisma } from "@/lib/prisma";
import { assertStorageQuota, incrementStorageUsage } from "@/lib/storage-quota";
import { handleApiError, ApiError } from "@/lib/api-error";
import { validateImageMagicBytes, sanitizeClientFilename } from "@/lib/security/image-sanitizer";

// ─────────────────────────────────────────────────────────────────────────────
// Validation Schema
// ─────────────────────────────────────────────────────────────────────────────

const processSchema = z.object({
  photoId: z.string().uuid("photoId должен быть валидным UUID"),
  masterKey: z.string().min(1, "masterKey обязателен"),
  originalName: z.string().min(1, "Оригинальное имя файла обязательно"),
  fileSize: z.number().positive("Размер файла должен быть положительным"),
  mimeType: z.string().default("image/jpeg"),
});

// ─────────────────────────────────────────────────────────────────────────────
// Route Handler
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/admin/galleries/[id]/photos/process
 *
 * Серверная обработка фото после его загрузки в S3:
 *  1. Аутентификация + проверка владения (requireGalleryOwner).
 *  2. Загружает поля галереи: mode + студию фотографа для водяного знака.
 *  3. Скачивает оригинал из S3 в Buffer. masterKey остаётся в S3 без изменений.
 *  4. Sharp pipeline: ресайз → [водяной знак если PROOFING] → WebP → S3.
 *  5. Создаёт запись Photo в БД.
 *  6. Атомарно увеличивает storageUsedBytes пользователя на fileSize.
 *
 * Квота: счётчик обновляется ПОСЛЕ успешного создания Photo в БД —
 * если запись не создана, счётчик не меняется.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id: galleryId } = await params;

    // 1. Аутентификация + проверка владения галереей
    const { user } = await requireGalleryOwner(request, galleryId);

    // 2. Загружаем полные данные галереи: mode + студия для вотермарка
    const gallery = await prisma.gallery.findUniqueOrThrow({
      where: { id: galleryId },
      select: {
        id: true,
        title: true,
        mode: true,
        watermarkEnabled: true,
        watermarkText: true,
        watermarkOpacity: true,
        watermarkPosition: true,
        user: {
          select: {
            name: true,
            studioName: true,
          },
        },
      },
    });

    // 3. Валидация тела запроса
    const body: unknown = await request.json();
    const { photoId, masterKey, originalName, fileSize, mimeType } =
      processSchema.parse(body);

    // 3.1 Идемпотентность: если фото уже создано (повтор запроса/сетевой сбой), возвращаем его сразу
    const existingPhoto = await prisma.photo.findUnique({
      where: { id: photoId },
    });
    if (existingPhoto) {
      if (existingPhoto.galleryId !== gallery.id) {
        throw ApiError.forbidden("Цей photoId належить іншій галереї");
      }
      return NextResponse.json(existingPhoto, { status: 200 });
    }

    // Повторная проверка квоты — между upload-url и process квота могла измениться
    await assertStorageQuota(user.id, fileSize);

    // 4. Скачуємо оригінал з S3
    const masterBuffer = await getS3ObjectBuffer(masterKey);

    // 4.1 Перевірка реальної сигнатури файлу (Magic Bytes)
    const magicCheck = validateImageMagicBytes(masterBuffer);
    if (!magicCheck.valid) {
      await deleteS3Object(masterKey).catch(() => {});
      throw ApiError.badRequest(magicCheck.error || "Файл не є валідним зображенням або містить небезпечний код");
    }

    const safeOriginalName = sanitizeClientFilename(originalName);

    // 5. Визначаємо конфігурацію водяного знака
    let watermarkOptions: { text: string; opacity?: number; position?: "CENTER" | "BOTTOM_RIGHT" | "REPEAT" } | undefined = undefined;
    if (user.subscriptionTier === "FREE") {
      watermarkOptions = {
        text: "PIXORA",
        opacity: 35,
        position: "CENTER",
      };
    } else if (gallery.watermarkEnabled) {
      watermarkOptions = {
        text: gallery.watermarkText || gallery.user.studioName || gallery.user.name || "Pixora Proof",
        opacity: gallery.watermarkOpacity ?? 35,
        position: (gallery.watermarkPosition as "CENTER" | "BOTTOM_RIGHT" | "REPEAT") || "CENTER",
      };
    }

    // 6. Sharp pipeline: ресайз → [водяний знак] → WebP → S3 (previewKey)
    const { previewKey, width, height } = await processAndSavePreview(
      masterBuffer,
      gallery.id,
      photoId,
      watermarkOptions
    );

    // 7. Створення запису Photo в БД (з захистом від стану гонки P2002)
    let photo;
    try {
      photo = await prisma.photo.create({
        data: {
          id: photoId,
          galleryId: gallery.id,
          originalName: safeOriginalName,
          fileSize,
          mimeType,
          masterKey,
          previewKey,
          width: width > 0 ? width : null,
          height: height > 0 ? height : null,
          sortOrder: 0,
        },
      });

      // 8. Атомарное увеличение счётчика использованного места.
      //    Выполняется ПОСЛЕ создания записи — если Photo не создан, счётчик не меняем.
      //    Не блокируем ответ — ошибка логируется, но не откатывает Photo.
      incrementStorageUsage(user.id, fileSize).catch((err) => {
        console.error(
          `[StorageQuota] Не удалось обновить storageUsedBytes для user ${user.id}:`,
          err
        );
      });
    } catch (createError: any) {
      if (createError?.code === "P2002") {
        const fallback = await prisma.photo.findUnique({
          where: { id: photoId },
        });
        if (fallback) {
          return NextResponse.json(fallback, { status: 200 });
        }
      }
      throw createError;
    }

    return NextResponse.json(photo, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
