import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPresignedDownloadUrl } from "@/lib/s3";
import { handleApiError, ApiError } from "@/lib/api-error";
import jwt from "jsonwebtoken";
import { logGalleryActivity } from "@/lib/analytics";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; photoId: string }> }
): Promise<NextResponse> {
  try {
    const { id: tokenOrId, photoId } = await params;

    // 1. Поиск галереи
    const gallery = await prisma.gallery.findFirst({
      where: {
        OR: [{ accessToken: tokenOrId }, { id: tokenOrId }],
        status: "ACTIVE",
      },
      select: {
        id: true,
        allowDownload: true,
        pinHash: true,
        expiresAt: true,
      },
    });

    if (!gallery) {
      throw ApiError.notFound("Галерея не найдена или доступ ограничен");
    }

    if (gallery.expiresAt && new Date() > new Date(gallery.expiresAt)) {
      // Использовать ручной ответ, так как gone 410 нет в фабриках
      return NextResponse.json(
        { error: "Срок действия галереи истёк. Скачивание недоступно." },
        { status: 410 }
      );
    }

    if (!gallery.allowDownload) {
      throw ApiError.forbidden("Скачивание отключено фотографом");
    }

    // 2. Проверка PIN-кода (если защищено)
    if (gallery.pinHash) {
      const cookieStore = await request.cookies;
      const sessionToken = cookieStore.get(`gallery_session_${gallery.id}`)?.value;

      if (!sessionToken) {
        throw ApiError.unauthorized("Требуется PIN-код");
      }

      try {
        jwt.verify(sessionToken, process.env.JWT_SECRET || "pixora-secret-key");
      } catch {
        throw ApiError.unauthorized("Требуется PIN-код");
      }
    }

    // 3. Поиск фото
    const photo = await prisma.photo.findFirst({
      where: {
        id: photoId,
        galleryId: gallery.id,
      },
      select: {
        id: true,
        originalName: true,
        masterKey: true,
      },
    });

    if (!photo) {
      throw ApiError.notFound("Фото не найдено");
    }

    // 4. Отдача оригинального файла
    // Генерируем URL на S3 с Content-Disposition
    const downloadUrl = await getPresignedDownloadUrl(photo.masterKey, photo.originalName);

    await logGalleryActivity({
      galleryId: gallery.id,
      type: "DOWNLOAD_SINGLE",
      req: request,
      metadata: { photoId, originalName: photo.originalName },
    });

    // Выполняем редирект
    return NextResponse.redirect(downloadUrl, 307);
  } catch (error) {
    return handleApiError(error);
  }
}
