import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireGalleryOwner } from "@/lib/guards";
import { deleteS3Object } from "@/lib/s3";
import { decrementStorageUsage } from "@/lib/storage-quota";
import { handleApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// Validation Schema
// ─────────────────────────────────────────────────────────────────────────────

const batchDeleteSchema = z.object({
  photoIds: z
    .array(z.string().uuid("Некорректный формат ID фотографии"))
    .min(1, "Массив photoIds не должен быть пустым"),
});

// ─────────────────────────────────────────────────────────────────────────────
// Route Handler
// ─────────────────────────────────────────────────────────────────────────────

/**
 * DELETE /api/admin/galleries/[id]/photos/batch
 *
 * Пакетное удаление фотографий:
 *  1. Проверяет авторизацию и принадлежность галереи.
 *  2. Находит только те фото из списка, которые реально принадлежат этой галерее.
 *  3. Удаляет записи из БД.
 *  4. Параллельно удаляет файлы из S3 и уменьшает квоту.
 *  5. Ошибки S3 не обрывают запрос (eventual consistency).
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id: galleryId } = await params;

    // 1. Авторизация и проверка владения (выбрасывает 401/403/404)
    const { user } = await requireGalleryOwner(request, galleryId);

    // 2. Валидация тела
    const body: unknown = await request.json();
    const { photoIds } = batchDeleteSchema.parse(body);

    // 3. Выборка удаляемых фото (только из текущей галереи)
    const photos = await prisma.photo.findMany({
      where: {
        id: { in: photoIds },
        galleryId,
      },
      select: {
        id: true,
        fileSize: true,
        masterKey: true,
        previewKey: true,
        thumbKey: true,
      },
    });

    if (photos.length === 0) {
      return NextResponse.json({
        success: true,
        deletedCount: 0,
        freedBytes: 0,
      });
    }

    // 4. Подсчёт высвобождаемой квоты
    // fileSize у нас Int, поэтому стандартный reduce отлично работает
    const totalBytes = photos.reduce((acc, p) => acc + p.fileSize, 0);

    // 5. Удаление записей из БД
    const deleteResult = await prisma.photo.deleteMany({
      where: {
        id: { in: photos.map((p) => p.id) },
      },
    });

    // 6. Сбор всех S3-ключей
    const s3Keys = photos.flatMap((p) =>
      [p.masterKey, p.previewKey, p.thumbKey].filter(
        (k): k is string => k !== null && k !== undefined
      )
    );

    // 7. Параллельное удаление S3-объектов + уменьшение квоты
    await Promise.all([
      s3Keys.length > 0
        ? Promise.allSettled(s3Keys.map(deleteS3Object)).then((results) => {
            results.forEach((result, i) => {
              if (result.status === "rejected") {
                console.error(
                  `[S3 Delete] Не удалось удалить объект "${s3Keys[i]}":`,
                  result.reason
                );
              }
            });
          })
        : Promise.resolve(),

      decrementStorageUsage(user.id, totalBytes).catch((err) => {
        console.error(
          `[StorageQuota] Не удалось уменьшить storageUsedBytes для user ${user.id}:`,
          err
        );
      }),
    ]);

    // 8. Ответ
    return NextResponse.json(
      {
        success: true,
        deletedCount: deleteResult.count,
        freedBytes: totalBytes,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
