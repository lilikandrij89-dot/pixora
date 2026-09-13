import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, ApiError } from "@/lib/api-error";
import { logGalleryActivity } from "@/lib/analytics";

const bodySchema = z.object({
  clientName: z.string().min(1, "Укажите ваше имя").max(100),
  clientEmail: z.string().email("Некорректный email").max(200).optional().nullable(),
  comment: z.string().max(2000).optional().nullable(),
  photoIds: z.array(z.string().uuid()).min(1, "Выберите хотя бы одно фото"),
});

/**
 * POST /api/client/galleries/[id]/selections
 *
 * Отправка клиентской подборки фотографу.
 * Создаёт запись GallerySelection с выбранными фото.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;

    const rawBody = await request.json().catch(() => ({}));
    const { clientName, clientEmail, comment, photoIds } = bodySchema.parse(rawBody);

    // 1. Найти активную галерею (по UUID или accessToken)
    const gallery = await prisma.gallery.findFirst({
      where: {
        OR: [{ id }, { accessToken: id }],
        status: "ACTIVE",
      },
      select: {
        id: true,
        allowSelection: true,
        isSelectionLocked: true,
        title: true,
        maxSelectionCount: true,
        user: {
          select: {
            email: true,
            name: true,
            studioName: true,
          }
        }
      },
    });

    if (!gallery) {
      throw ApiError.notFound("Галерея не найдена или недоступна");
    }

    if (!gallery.allowSelection) {
      throw ApiError.forbidden("Відбір фотографій не увімкнено для цієї галереї");
    }

    if (gallery.isSelectionLocked) {
      throw ApiError.forbidden("Отбор фотографий для этой галереи уже закрыт");
    }

    if (gallery.maxSelectionCount !== null && photoIds.length > gallery.maxSelectionCount) {
      throw ApiError.badRequest(`Превышен лимит отбора кадров. Ваш лимит: ${gallery.maxSelectionCount}`);
    }

    // 2. Проверяем, что все переданные photoIds принадлежат именно этой галерее
    const validPhotos = await prisma.photo.findMany({
      where: {
        id: { in: photoIds },
        galleryId: gallery.id,
      },
      select: { id: true },
    });

    const validPhotoIds = validPhotos.map((p) => p.id);
    const invalidIds = photoIds.filter((pid) => !validPhotoIds.includes(pid));
    if (invalidIds.length > 0) {
      throw ApiError.badRequest(
        `Некоторые фото не принадлежат этой галерее: ${invalidIds.slice(0, 3).join(", ")}`
      );
    }

    // 3. Создать запись подборки
    const photoIdsArray: string[] = Array.isArray(validPhotoIds)
      ? validPhotoIds.map(String)
      : [];

    const selection = await prisma.gallerySelection.create({
      data: {
        galleryId: gallery.id,
        clientName,
        clientEmail: clientEmail || null,
        comment: comment || null,
        photoIds: photoIdsArray,
      },
    });

    // 4. Отправка уведомления фотографу в фоне
    const adminSelectionUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin/galleries/${gallery.id}/selections`;
    const photographerName = gallery.user.studioName || gallery.user.name || "Фотограф";
    
    import("@/lib/email").then(({ sendSelectionNotificationEmail }) => {
      sendSelectionNotificationEmail({
        toEmail: gallery.user.email,
        photographerName,
        galleryTitle: gallery.title,
        clientName,
        clientEmail,
        photoCount: validPhotoIds.length,
        notes: comment,
        adminSelectionUrl,
      }).catch(err => {
        console.error("Ошибка при фоновой отправке email:", err);
      });
    }).catch(err => {
      console.error("Ошибка импорта модуля email:", err);
    });

    await logGalleryActivity({
      galleryId: gallery.id,
      type: "SUBMIT_SELECTION",
      req: request,
      metadata: { count: validPhotoIds.length, clientName },
    });

    return NextResponse.json(
      { success: true, selectionId: selection.id },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
