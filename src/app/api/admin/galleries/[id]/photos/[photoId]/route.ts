import { NextRequest, NextResponse } from "next/server";
import { requireGalleryOwner } from "@/lib/guards";
import { deleteS3Object } from "@/lib/s3";
import { prisma } from "@/lib/prisma";
import { decrementStorageUsage } from "@/lib/storage-quota";
import { handleApiError, ApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// Route Handler
// ─────────────────────────────────────────────────────────────────────────────

/**
 * DELETE /api/admin/galleries/[id]/photos/[photoId]
 *
 * Полностью удаляет фото:
 *  1. Проверяет авторизацию и принадлежность фото к галерее.
 *  2. Удаляет запись Photo из БД.
 *  3. Параллельно удаляет masterKey, previewKey, thumbKey из S3.
 *  4. Атомарно уменьшает storageUsedBytes пользователя на fileSize фото.
 *
 * Порядок: сначала БД, потом S3 + квота.
 * S3-ошибки логируются, но не фейлят ответ.
 * Квота-ошибка тоже логируется, но не откатывает удаление.
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; photoId: string }> }
): Promise<NextResponse> {
  try {
    const { id: galleryId, photoId } = await params;

    // 1. Аутентификация + проверка владения галереей
    const { user } = await requireGalleryOwner(request, galleryId);

    // 2. Поиск фото и проверка принадлежности к этой галерее
    const photo = await prisma.photo.findUnique({
      where: { id: photoId },
      select: {
        id: true,
        galleryId: true,
        fileSize: true,
        masterKey: true,
        previewKey: true,
        thumbKey: true,
      },
    });

    if (!photo) {
      throw new ApiError(404, "Фото не найдено");
    }

    if (photo.galleryId !== galleryId) {
      throw new ApiError(403, "Доступ запрещён");
    }

    // 3. Удаление из БД
    await prisma.photo.delete({
      where: { id: photoId },
    });

    // 4. Параллельно: удаление объектов из S3 + уменьшение счётчика квоты
    const s3Keys = [photo.masterKey, photo.previewKey, photo.thumbKey].filter(
      (k): k is string => k !== null && k !== undefined
    );

    const [s3Results] = await Promise.all([
      Promise.allSettled(s3Keys.map(deleteS3Object)),
      // Атомарное уменьшение с защитой от отрицательных значений
      decrementStorageUsage(user.id, photo.fileSize).catch((err) => {
        console.error(
          `[StorageQuota] Не удалось уменьшить storageUsedBytes для user ${user.id}:`,
          err
        );
      }),
    ]);

    // Логируем ошибки удаления S3-объектов
    s3Results.forEach((result, i) => {
      if (result.status === "rejected") {
        console.error(
          `[S3 Delete] Не удалось удалить объект "${s3Keys[i]}":`,
          result.reason
        );
      }
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
