import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, ApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/client/g/[accessToken]/lock
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Финальное утверждение выборки клиентом — «отправить фотографу».
 *
 * После вызова этого эндпоинта:
 *  - `isSelectionLocked` становится `true`
 *  - Клиент больше не может менять выборку (PATCH /photos/[photoId] будет отклонён)
 *  - Фотограф видит финальный список отобранных фото
 *
 * Идемпотентность: повторный вызов возвращает 400, а не 200,
 * чтобы клиент понял что его действие уже было принято ранее.
 */
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ accessToken: string }> }
): Promise<NextResponse> {
  try {
    const { accessToken } = await params;

    // 1. Поиск активной галереи по accessToken
    const gallery = await prisma.gallery.findUnique({
      where: { accessToken },
      select: {
        id: true,
        status: true,
        isSelectionLocked: true,
      },
    });

    if (!gallery || gallery.status !== "ACTIVE") {
      throw ApiError.notFound("Галерея не найдена");
    }

    // 2. Идемпотентная защита от повторной блокировки
    if (gallery.isSelectionLocked) {
      throw ApiError.badRequest("Галерея уже была утверждена ранее");
    }

    // 3. Подсчёт выбранных фото
    const selectedCount = await prisma.photo.count({
      where: { galleryId: gallery.id, isSelected: true },
    });

    // 4. Запрет пустой выборки
    if (selectedCount === 0) {
      throw ApiError.badRequest(
        "Нельзя отправить пустую выборку. Выберите хотя бы одну фотографию"
      );
    }

    // 5. Блокировка выборки — атомарное обновление
    await prisma.gallery.update({
      where: { id: gallery.id },
      data: { isSelectionLocked: true },
    });

    return NextResponse.json({
      success: true,
      selectedCount,
      message: "Выборка успешно отправлена фотографу",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
