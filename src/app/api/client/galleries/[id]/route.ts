import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPresignedDownloadUrl, getPublicUrl, getPresignedViewUrl } from "@/lib/s3";
import { handleApiError, ApiError } from "@/lib/api-error";
import { logGalleryActivity } from "@/lib/analytics";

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
        OR: [
          { accessToken: tokenOrId },
          { id: tokenOrId }
        ]
      },
      select: {
        id: true,
        title: true,
        clientName: true,
        shootDate: true,
        allowDownload: true,
        allowSelection: true,
        isSelectionLocked: true,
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
            fileSize: true,
            sectionId: true,
          },
        },
        sections: {
          orderBy: { position: "asc" },
          select: {
            id: true,
            title: true,
            position: true,
          },
        },
        user: {
          select: {
            name: true,
            studioName: true,
            avatarUrl: true,
            logoUrl: true,
            phone: true,
            instagram: true,
            telegram: true,
            website: true,
            customFooter: true,
          },
        },
      },
    });

    if (!gallery) {
      throw ApiError.notFound("Галерея не найдена или доступ ограничен");
    }

    await logGalleryActivity({
      galleryId: gallery.id,
      type: 'VIEW',
      req: _request,
    });

    const isExpired = gallery.expiresAt ? new Date() > new Date(gallery.expiresAt) : false;
    const coverUrl = gallery.photos[0]
      ? getPublicUrl(gallery.photos[0].previewKey) ??
        (await getPresignedViewUrl(gallery.photos[0].previewKey).catch(() => null))
      : null;

    if (isExpired) {
      return NextResponse.json({
      id: gallery.id,
        title: gallery.title,
        coverUrl,
        isExpired: true,
        expiresAt: gallery.expiresAt,
        photos: [],
        sections: [],
    }, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" }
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
        sections: [],
        totalPhotos: 0,
        photographer: {
          name: gallery.user.name,
          studioName: gallery.user.studioName,
          avatarUrl: gallery.user.avatarUrl,
          logoUrl: gallery.user.logoUrl,
          phone: gallery.user.phone,
          instagram: gallery.user.instagram,
          telegram: gallery.user.telegram,
          website: gallery.user.website,
          customFooter: gallery.user.customFooter,
        },
    }, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" }
    });
    }

    // 2. Для каждого фото генерируем URL для отображения (CDN или presigned)
    //    masterKey НИКОГДА не отдаётся клиенту
    const photosWithUrls = await Promise.all(
      gallery.photos.map(async (photo) => {
        const previewUrl =
          getPublicUrl(photo.previewKey) ??
          (await getPresignedViewUrl(photo.previewKey).catch(() => null));

        const thumbUrl = photo.thumbKey
          ? getPublicUrl(photo.thumbKey) ??
            (await getPresignedViewUrl(photo.thumbKey).catch(() => null))
          : previewUrl;

        return {
          id: photo.id,
          originalName: photo.originalName,
          previewUrl,
          thumbUrl,
          width: photo.width,
          height: photo.height,
          fileSize: photo.fileSize,
          sectionId: photo.sectionId,
        };
      })
    );

    const finalCoverUrl = photosWithUrls[0]?.previewUrl ?? null;

    return NextResponse.json({
      id: gallery.id,
      title: gallery.title,
      clientName: gallery.clientName,
      shootDate: gallery.shootDate,
      allowDownload: gallery.allowDownload,
      allowSelection: gallery.allowSelection,
      isSelectionLocked: gallery.isSelectionLocked,
      mode: gallery.mode,
      coverUrl: finalCoverUrl,
      isPinProtected,
      isExpired: false,
      expiresAt: gallery.expiresAt,
      photographer: {
        name: gallery.user.name,
        studioName: gallery.user.studioName,
        avatarUrl: gallery.user.avatarUrl,
        logoUrl: gallery.user.logoUrl,
        phone: gallery.user.phone,
        instagram: gallery.user.instagram,
        telegram: gallery.user.telegram,
        website: gallery.user.website,
        customFooter: gallery.user.customFooter,
      },
      sections: gallery.sections,
      photos: photosWithUrls,
      totalPhotos: photosWithUrls.length,
    }, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" }
    });
  } catch (error) {
    return handleApiError(error);
  }
}
