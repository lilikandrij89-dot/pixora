import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPublicUrl, getPresignedDownloadUrl } from "@/lib/s3";
import { handleApiError, ApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

/** Фото, безопасное для отдачи публичному клиенту (без masterKey) */
interface ClientPhoto {
  id: string;
  previewUrl: string;
  thumbKey: string | null;
  width: number | null;
  height: number | null;
  isSelected: boolean;
  clientComment: string | null;
  sortOrder: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/client/g/[accessToken]
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Публичный эндпоинт для клиента — доступ по accessToken из ссылки.
 * Не требует авторизации.
 *
 * Правила безопасности:
 *  - masterKey НИКОГДА не возвращается клиенту
 *  - DRAFT галереи возвращают 404 (клиент ещё не должен видеть)
 *  - previewKey преобразуется в URL (CDN или временный presigned)
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ accessToken: string }> }
): Promise<NextResponse> {
  try {
    const { accessToken } = await params;

    // 1. Поиск галереи по accessToken (@@index на этом поле — O(1))
    const gallery = await prisma.gallery.findUnique({
      where: { accessToken },
      select: {
        id: true,
        title: true,
        clientName: true,
        shootDate: true,
        mode: true,
        status: true,
        maxSelectionCount: true,
        isSelectionLocked: true,
        allowDownload: true,
        createdAt: true,
        // Фото упорядочены по sortOrder → createdAt
        photos: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          select: {
            id: true,
            // masterKey намеренно НЕ включён в select
            previewKey: true,
            thumbKey: true,
            width: true,
            height: true,
            isSelected: true,
            clientComment: true,
            sortOrder: true,
          },
        },
        // Имя фотографа (студии) для отображения в шапке
        user: {
          select: {
            name: true,
            studioName: true,
          },
        },
      },
    });

    // 2. Галерея не найдена или ещё в черновике — единый 404
    //    (не раскрываем факт существования DRAFT-галереи)
    if (!gallery || gallery.status === "DRAFT") {
      throw new ApiError(404, "Галерея не найдена");
    }

    // 3. Преобразуем previewKey → URL для каждого фото
    //    Выполняем параллельно если нужны presigned URLs (нет CDN-домена)
    const clientPhotos: ClientPhoto[] = await Promise.all(
      gallery.photos.map(async (photo) => ({
        id: photo.id,
        previewUrl: await resolvePreviewUrl(photo.previewKey),
        thumbKey: photo.thumbKey,
        width: photo.width,
        height: photo.height,
        isSelected: photo.isSelected,
        clientComment: photo.clientComment,
        sortOrder: photo.sortOrder,
      }))
    );

    // 4. Формируем ответ — галерея без внутренних полей
    return NextResponse.json({
      id: gallery.id,
      title: gallery.title,
      clientName: gallery.clientName,
      shootDate: gallery.shootDate,
      mode: gallery.mode,
      status: gallery.status,
      maxSelectionCount: gallery.maxSelectionCount,
      isSelectionLocked: gallery.isSelectionLocked,
      allowDownload: gallery.allowDownload,
      photographer: {
        name: gallery.user.name,
        studioName: gallery.user.studioName,
      },
      photos: clientPhotos,
      stats: {
        totalPhotos: gallery.photos.length,
        selectedCount: gallery.photos.filter((p) => p.isSelected).length,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Разрешает previewKey в публично-доступный URL.
 *
 * Стратегия:
 *  - Если задан S3_PUBLIC_DOMAIN — использует CDN-URL (быстро, без доп. запросов)
 *  - Иначе — генерирует presigned GetObject URL (TTL 2 часа для страницы галереи)
 */
async function resolvePreviewUrl(previewKey: string): Promise<string> {
  const cdnUrl = getPublicUrl(previewKey);
  if (cdnUrl) return cdnUrl;

  // Presigned URL на 2 часа — разумное время сессии просмотра галереи
  return getPresignedDownloadUrl(previewKey, previewKey.split("/").pop() ?? "preview.webp", 7200);
}
