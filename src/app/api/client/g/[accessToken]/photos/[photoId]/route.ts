import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { togglePhotoSelectionSchema } from "@/lib/validations/selection";
import { handleApiError, ApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/client/g/[accessToken]/photos/[photoId]
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Клиентский эндпоинт переключения выборки фото.
 * Не требует JWT-авторизации — доступ по accessToken галереи.
 *
 * Бизнес-правила:
 *  - Галерея должна быть ACTIVE (не DRAFT / ARCHIVED)
 *  - Режим должен быть PROOFING
 *  - Выборка не должна быть заблокирована (isSelectionLocked)
 *  - При выборе — проверяем лимит maxSelectionCount
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ accessToken: string; photoId: string }> }
): Promise<NextResponse> {
  try {
    const { accessToken, photoId } = await params;

    // 1. Поиск активной галереи по accessToken
    const gallery = await prisma.gallery.findUnique({
      where: { accessToken },
      select: {
        id: true,
        status: true,
        mode: true,
        isSelectionLocked: true,
        maxSelectionCount: true,
      },
    });

    if (!gallery || gallery.status !== "ACTIVE") {
      throw ApiError.notFound("Галерея не найдена");
    }

    // 2. Проверка режима галереи
    if (gallery.mode !== "PROOFING") {
      throw ApiError.badRequest("Галерея не в режиме отбора");
    }

    // 3. Проверка блокировки выборки
    if (gallery.isSelectionLocked) {
      throw ApiError.badRequest(
        "Выборка заблокирована фотографом или уже утверждена"
      );
    }

    // 4. Поиск фото с проверкой принадлежности к галерее
    const photo = await prisma.photo.findUnique({
      where: { id: photoId },
      select: {
        id: true,
        galleryId: true,
        isSelected: true,
        clientComment: true,
      },
    });

    if (!photo || photo.galleryId !== gallery.id) {
      throw ApiError.notFound("Фото не найдено");
    }

    // 5. Валидация тела запроса
    const body: unknown = await request.json();
    const { isSelected, clientComment } = togglePhotoSelectionSchema.parse(body);

    // 6. Проверка лимита — только когда пытаемся ДОБАВИТЬ в выборку
    //    (сброс выборки isSelected: false лимитом не ограничен)
    if (isSelected && !photo.isSelected && gallery.maxSelectionCount !== null) {
      const currentSelectedCount = await prisma.photo.count({
        where: { galleryId: gallery.id, isSelected: true },
      });

      if (currentSelectedCount >= gallery.maxSelectionCount) {
        throw ApiError.badRequest(
          `Достигнут лимит выбора фотографий (${gallery.maxSelectionCount})`
        );
      }
    }

    // 7. Обновление фото
    //    clientComment обновляем только если поле явно передано в теле запроса
    const updated = await prisma.photo.update({
      where: { id: photoId },
      data: {
        isSelected,
        // undefined — поле не передано → не трогаем текущее значение
        // null      — клиент явно стёр комментарий → записываем null
        ...(clientComment !== undefined && { clientComment }),
      },
      select: {
        id: true,
        isSelected: true,
        clientComment: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
