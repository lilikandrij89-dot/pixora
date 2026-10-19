import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireGalleryOwner } from "@/lib/guards";
import { updateGallerySchema } from "@/lib/validations/gallery";
import { deleteS3Object } from "@/lib/s3";
import { decrementStorageUsage } from "@/lib/storage-quota";
import { handleApiError, ApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/galleries/[id]
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Возвращает галерею со списком всех фото, отсортированных по
 * `sortOrder` (ASC), затем по дате создания (ASC), и статистикой отбора.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    await requireGalleryOwner(request, id);

    const gallery = await prisma.gallery.findUnique({
      where: { id },
      include: {
        photos: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          select: {
            id: true,
            originalName: true,
            fileSize: true,
            mimeType: true,
            width: true,
            height: true,
            masterKey: true,
            previewKey: true,
            thumbKey: true,
            isSelected: true,
            clientComment: true,
            sortOrder: true,
            sectionId: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        sections: {
          orderBy: { position: "asc" },
        },
        _count: {
          select: { photos: true, activities: true, selections: true },
        },
        selections: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        user: {
          select: { subscriptionTier: true, handle: true }
        }
      },
    });

    if (!gallery) throw new ApiError(404, "Галерея не найдена");

    // Заменим ключи S3 на presigned URLs для отображения
    const { getPublicUrl, getPresignedDownloadUrl } = await import("@/lib/s3");
    
    const photosWithUrls = await Promise.all(
      gallery.photos.map(async (photo) => {
        const previewUrl = photo.previewKey ? (
          getPublicUrl(photo.previewKey) ??
          (await getPresignedDownloadUrl(photo.previewKey, "preview.jpg", 3600).catch(() => null))
        ) : null;
        
        const thumbUrl = photo.thumbKey ? (
          getPublicUrl(photo.thumbKey) ??
          (await getPresignedDownloadUrl(photo.thumbKey, "thumb.jpg", 3600).catch(() => null))
        ) : null;

        return { ...photo, previewUrl, thumbUrl };
      })
    );

    // Статистика отбора
    const selectedCount = await prisma.photo.count({
      where: { galleryId: id, isSelected: true },
    });

    return NextResponse.json({
      ...gallery,
      photos: photosWithUrls,
      stats: {
        totalPhotos: gallery?._count.photos ?? 0,
        selectedCount,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/admin/galleries/[id]
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Частичное обновление полей галереи.
 * Передавай только те поля, которые нужно изменить.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const { user } = await requireGalleryOwner(request, id);

    const body: unknown = await request.json();
    const data = updateGallerySchema.parse(body);

    const { getTierFeatures } = await import("@/lib/tier-limits");
    const tierFeatures = getTierFeatures(user.subscriptionTier);

    if (data.watermarkEnabled !== undefined && data.watermarkEnabled && !tierFeatures.canCustomWatermark) {
      throw ApiError.forbidden("Кастомний водяний знак доступний лише на тарифах Pro та Studio");
    }

    let finalSlugToUpdate = undefined;
    if (data.slug !== undefined) {
      if (data.slug === "" || data.slug === null) {
        finalSlugToUpdate = null;
      } else {
        if (!tierFeatures.canCustomSlug) {
          throw ApiError.forbidden("Персональні посилання для галерей доступні на тарифах Профі та Студія");
        }
        const { slugify, validateGallerySlug } = await import("@/lib/slugs");
        const clean = slugify(data.slug);
        const val = validateGallerySlug(clean);
        if (!val.valid) {
          return NextResponse.json({ error: val.error }, { status: 400 });
        }
        const existing = await prisma.gallery.findFirst({
          where: { userId: user.id, slug: clean, id: { not: id } },
          select: { id: true },
        });
        if (existing) {
          return NextResponse.json(
            { error: "Галерея з такою адресою вже існує у вашому списку зйомок" },
            { status: 409 }
          );
        }
        finalSlugToUpdate = clean;
      }
    }

    const updated = await prisma.gallery.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(finalSlugToUpdate !== undefined && { slug: finalSlugToUpdate }),
        ...(data.clientName !== undefined && { clientName: data.clientName }),
        ...(data.shootDate !== undefined && { shootDate: data.shootDate }),
        ...(data.mode !== undefined && { mode: data.mode }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.maxSelectionCount !== undefined && {
          maxSelectionCount: data.maxSelectionCount,
        }),
        ...(data.isSelectionLocked !== undefined && {
          isSelectionLocked: data.isSelectionLocked,
        }),
        ...(data.allowDownload !== undefined && {
          allowDownload: data.allowDownload,
        }),
        ...(data.allowSelection !== undefined && {
          allowSelection: data.allowSelection,
        }),
        ...(data.watermarkEnabled !== undefined && { watermarkEnabled: data.watermarkEnabled }),
        ...(data.watermarkText !== undefined && { watermarkText: data.watermarkText }),
        ...(data.watermarkOpacity !== undefined && { watermarkOpacity: data.watermarkOpacity }),
        ...(data.watermarkPosition !== undefined && { watermarkPosition: data.watermarkPosition }),
        ...(data.expiresAt !== undefined && { expiresAt: data.expiresAt }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/admin/galleries/[id]
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Удаляет галерею каскадно.
 *
 * Порядок операций:
 *  1. Собираем все S3-ключи всех фото галереи.
 *  2. Удаляем запись галереи из БД (Prisma каскадно удалит Photo).
 *  3. Параллельно удаляем все объекты из S3.
 *
 * S3-ошибки логируются, но не приводят к ошибке ответа — orphaned
 * объекты убираются lifecycle-политикой бакета.
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const { user } = await requireGalleryOwner(request, id);

    // 1. Собираем S3-ключи и суммарный fileSize всех фото до удаления из БД
    const photos = await prisma.photo.findMany({
      where: { galleryId: id },
      select: { masterKey: true, previewKey: true, thumbKey: true, fileSize: true },
    });

    const totalBytes = photos.reduce((sum, p) => sum + p.fileSize, 0);

    // 2. Удаляем галерею из БД (Prisma cascades → удаляет все Photo и Orders)
    await prisma.gallery.delete({ where: { id } });

    // 3. Параллельно: S3 cleanup + уменьшение квоты
    const s3Keys: string[] = photos.flatMap((p) =>
      [p.masterKey, p.previewKey, p.thumbKey].filter((k): k is string => k !== null)
    );

    await Promise.all([
      // S3 cleanup
      s3Keys.length > 0
        ? Promise.allSettled(s3Keys.map(deleteS3Object)).then((results) => {
            results.forEach((result, i) => {
              if (result.status === "rejected") {
                console.error(
                  `[S3 Cleanup] Не удалось удалить "${s3Keys[i]}":`,
                  result.reason
                );
              }
            });
          })
        : Promise.resolve(),

      // Уменьшение счётчика использованного места
      totalBytes > 0
        ? decrementStorageUsage(user.id, totalBytes).catch((err) => {
            console.error(
              `[StorageQuota] Не удалось уменьшить storageUsedBytes для user ${user.id}:`,
              err
            );
          })
        : Promise.resolve(),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

