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
      where: isUuid ? { id: tokenOrId } : { accessToken: tokenOrId },
      select: {
        id: true,
        status: true,
        createdAt: true,
        allowDownload: true,
        expiresAt: true,
        user: { select: { subscriptionTier: true } }
      },
    });

    if (!gallery) {
      throw ApiError.notFound("Галерея не найдена или доступ ограничен");
    }

    const isFree = gallery.user.subscriptionTier === "FREE";
    const isExpired = 
      gallery.status === "ARCHIVED" ||
      (gallery.expiresAt ? new Date() > new Date(gallery.expiresAt) : false) ||
      (isFree && (Date.now() - new Date(gallery.createdAt).getTime()) > 30 * 24 * 60 * 60 * 1000);

    if (isExpired) {
      return NextResponse.json(
        { error: "Термін дії галереї вичерпано. Скачування недоступне." },
        { status: 403 }
      );
    }

    if (!gallery.allowDownload) {
      throw ApiError.forbidden("Скачивание отключено фотографом");
    }

    const { getTierFeatures } = await import("@/lib/tier-limits");
    const tierFeatures = getTierFeatures(gallery.user.subscriptionTier);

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
        previewKey: true,
      },
    });

    if (!photo) {
      throw ApiError.notFound("Фото не найдено");
    }

    // 3. Отдача файла через presigned URL
    const keyToDownload = tierFeatures.canOriginalDownload && photo.masterKey
      ? photo.masterKey
      : photo.previewKey;

    if (!keyToDownload) {
      throw ApiError.notFound("Файл не найден");
    }

    const downloadUrl = await getPresignedDownloadUrl(keyToDownload, photo.originalName);

    await logGalleryActivity({
      galleryId: gallery.id,
      type: "DOWNLOAD_SINGLE",
      req: request,
      metadata: { photoId, originalName: photo.originalName },
    });

    return NextResponse.redirect(downloadUrl);
  } catch (error) {
    return handleApiError(error);
  }
}
