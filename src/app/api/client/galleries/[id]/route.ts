import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPresignedDownloadUrl, getPublicUrl } from "@/lib/s3";
import { handleApiError, ApiError } from "@/lib/api-error";

/**
 * GET /api/client/galleries/[id]
 *
 * Публичный эндпоинт для отображения галереи по accessToken (или id).
 * Не возвращает masterKey — только presigned/CDN URL превью и миниатюр.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id: tokenOrId } = await params;

    // 1. Ищем активную галерею по accessToken ИЛИ UUID
    const gallery = await prisma.gallery.findFirst({
      where: {
        OR: [{ accessToken: tokenOrId }, { id: tokenOrId }],
        status: "ACTIVE",
      },
      select: {
        id: true,
        title: true,
        clientName: true,
        shootDate: true,
        allowDownload: true,
        mode: true,
        pinHash: true,
        expiresAt: true,
        photos: {
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            originalName: true,
            previewKey: true,
            thumbKey: true,
            width: true,
            height: true,
          },
        },
        user: {
          select: {
            name: true,
            studioName: true,
          },
        },
      },
    });

    if (!gallery) {
      throw ApiError.notFound("Галерея не найдена или доступ ограничен");
    }

    const isExpired = gallery.expiresAt ? new Date() > new Date(gallery.expiresAt) : false;
    const coverUrl = gallery.photos[0]
      ? getPublicUrl(gallery.photos[0].previewKey) ??
        (await getPresignedDownloadUrl(gallery.photos[0].previewKey, gallery.photos[0].originalName, 3600).catch(() => null))
      : null;

    if (isExpired) {
      return NextResponse.json({
        id: gallery.id,
        title: gallery.title,
        coverUrl,
        isExpired: true,
        expiresAt: gallery.expiresAt,
        photos: [],
      });
    }

    let isPinProtected = false;
    let isAuthorized = true;

    if (gallery.pinHash) {
      isPinProtected = true;
      isAuthorized = false;
      const cookieStore = await _request.cookies;
      const token = cookieStore.get(`gallery_session_${gallery.id}`)?.value;
      if (token) {
        try {
          const jwt = await import("jsonwebtoken");
          jwt.verify(token, process.env.JWT_SECRET || "pixora-secret-key");
          isAuthorized = true;
        } catch {
          // ignore
        }
      }
    }

    if (!isAuthorized) {
      return NextResponse.json({
        id: gallery.id,
        title: gallery.title,
        clientName: gallery.clientName,
        shootDate: gallery.shootDate,
        coverUrl: null,
        isPinProtected: true,
        isExpired: false,
        expiresAt: gallery.expiresAt,
        photos: [],
        totalPhotos: 0,
        photographer: {
          name: gallery.user.name,
          studioName: gallery.user.studioName,
        },
      });
    }

    // 2. Для каждого фото генерируем URL для отображения (CDN или presigned)
    //    masterKey НИКОГДА не отдаётся клиенту
    const photosWithUrls = await Promise.all(
      gallery.photos.map(async (photo) => {
        const previewUrl =
          getPublicUrl(photo.previewKey) ??
          (await getPresignedDownloadUrl(photo.previewKey, photo.originalName, 3600).catch(() => null));

        const thumbUrl = photo.thumbKey
          ? getPublicUrl(photo.thumbKey) ??
            (await getPresignedDownloadUrl(photo.thumbKey, photo.originalName, 3600).catch(() => null))
          : previewUrl;

        return {
          id: photo.id,
          originalName: photo.originalName,
          previewUrl,
          thumbUrl,
          width: photo.width,
          height: photo.height,
        };
      })
    );

    const coverUrl = photosWithUrls[0]?.previewUrl ?? null;

    return NextResponse.json({
      id: gallery.id,
      title: gallery.title,
      clientName: gallery.clientName,
      shootDate: gallery.shootDate,
      allowDownload: gallery.allowDownload,
      mode: gallery.mode,
      coverUrl,
      isPinProtected,
      photographer: {
        name: gallery.user.name,
        studioName: gallery.user.studioName,
      },
      photos: photosWithUrls,
      totalPhotos: photosWithUrls.length,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
