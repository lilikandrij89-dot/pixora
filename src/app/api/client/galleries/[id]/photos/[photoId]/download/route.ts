import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPresignedDownloadUrl } from "@/lib/s3";
import { handleApiError, ApiError } from "@/lib/api-error";
import { logGalleryActivity } from "@/lib/analytics";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; photoId: string }> }
): Promise<NextResponse> {
  try {
    const { id: tokenOrId, photoId } = await params;

    const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(tokenOrId);

    // 1. Поиск галереи
    const gallery = await prisma.gallery.findFirst({
      where: isUuid ? { id: tokenOrId, status: "ACTIVE" } : { accessToken: tokenOrId, status: "ACTIVE" },
      select: {
        id: true,
        allowDownload: true,
        expiresAt: true,
      },
    });

    if (!gallery) {
      throw ApiError.notFound("Галерея не найдена или доступ ограничен");
    }

    if (gallery.expiresAt && new Date() > new Date(gallery.expiresAt)) {
      return NextResponse.json(
        { error: "Срок действия галереи истёк. Скачивание недоступно." },
        { status: 410 }
      );
    }

    if (!gallery.allowDownload) {
      throw ApiError.forbidden("Скачивание отключено фотографом");
    }

    // 2. Поиск фото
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

    // 3. Отдача оригинального файла через presigned URL
    const downloadUrl = await getPresignedDownloadUrl(photo.masterKey, photo.originalName);

    await logGalleryActivity({
      galleryId: gallery.id,
      type: "DOWNLOAD_SINGLE",
      req: request,
      metadata: { photoId, originalName: photo.originalName },
    });

    return NextResponse.redirect(downloadUrl, 307);
  } catch (error) {
    return handleApiError(error);
  }
}
