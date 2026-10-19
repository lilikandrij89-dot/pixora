import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPublicUrl, getPresignedViewUrl } from "@/lib/s3";
import { handleApiError, ApiError } from "@/lib/api-error";
import { logGalleryActivity } from "@/lib/analytics";
import { getTierFeatures } from "@/lib/tier-limits";

/**
 * GET /api/client/galleries/by-slug?handle=xxx&slug=yyy
 *
 * Отримання галереї за персональним посиланням фотографа (наприклад, pixora.com/ivanov/wedding).
 * Перевіряє тариф фотографа: якщо «Старт» — повертає обмеження та технічний токен для редиректу.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const handle = searchParams.get("handle")?.toLowerCase().trim();
    const slug = searchParams.get("slug")?.toLowerCase().trim();

    if (!handle || !slug) {
      throw ApiError.badRequest("Не вказано нікнейм або адресу галереї");
    }

    const gallery = await prisma.gallery.findFirst({
      where: {
        slug,
        user: { handle },
      },
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
        clientName: true,
        shootDate: true,
        allowDownload: true,
        allowSelection: true,
        isSelectionLocked: true,
        mode: true,
        expiresAt: true,
        accessToken: true,
        slug: true,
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
            handle: true,
            phone: true,
            instagram: true,
            telegram: true,
            website: true,
            customFooter: true,
            subscriptionTier: true,
          },
        },
      },
    });

    if (!gallery) {
      throw ApiError.notFound("Галерею не знайдено");
    }

    // Перевірка валідності тарифу: персональні посилання дозволені лише на Профі та Студія
    const tierFeatures = getTierFeatures(gallery.user.subscriptionTier);
    if (!tierFeatures.canCustomSlug) {
      return NextResponse.json(
        {
          error: "TIER_RESTRICTED",
          message: "Персональні красиві посилання (/нікнейм/зйомка) доступні виключно на тарифах «Профі» та «Студія».",
          accessToken: gallery.accessToken,
          redirectUrl: `/g/${gallery.accessToken}`,
        },
        { status: 403 }
      );
    }

    await logGalleryActivity({
      galleryId: gallery.id,
      type: "VIEW",
      req: request,
    });

    const isFree = gallery.user.subscriptionTier === "FREE";
    const isExpired =
      gallery.status === "ARCHIVED" ||
      (gallery.expiresAt ? new Date() > new Date(gallery.expiresAt) : false) ||
      (isFree && Date.now() - new Date(gallery.createdAt).getTime() > 30 * 24 * 60 * 60 * 1000);

    const coverUrl = gallery.photos[0]
      ? getPublicUrl(gallery.photos[0].previewKey) ??
        (await getPresignedViewUrl(gallery.photos[0].previewKey).catch(() => null))
      : null;

    const photographerInfo = {
      name: gallery.user.name,
      studioName: gallery.user.studioName,
      avatarUrl: gallery.user.avatarUrl,
      logoUrl: gallery.user.logoUrl,
      handle: gallery.user.handle,
      phone: gallery.user.phone,
      instagram: gallery.user.instagram,
      telegram: gallery.user.telegram,
      website: gallery.user.website,
      customFooter: gallery.user.customFooter,
      subscriptionTier: gallery.user.subscriptionTier,
    };

    if (isExpired) {
      return NextResponse.json(
        {
          id: gallery.id,
          title: gallery.title,
          coverUrl,
          isExpired: true,
          expiresAt: gallery.expiresAt,
          photographer: photographerInfo,
          photos: [],
          sections: [],
          accessToken: gallery.accessToken,
        },
        {
          headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
        }
      );
    }

    // CDN або presigned URL для кожного фото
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

    return NextResponse.json(
      {
        id: gallery.id,
        title: gallery.title,
        clientName: gallery.clientName,
        shootDate: gallery.shootDate,
        allowDownload: gallery.allowDownload ?? true,
        allowSelection: gallery.allowSelection,
        isSelectionLocked: gallery.isSelectionLocked,
        mode: gallery.mode,
        coverUrl: finalCoverUrl,
        isExpired: false,
        expiresAt: gallery.expiresAt,
        photographer: photographerInfo,
        sections: gallery.sections,
        photos: photosWithUrls,
        totalPhotos: photosWithUrls.length,
        accessToken: gallery.accessToken,
        slug: gallery.slug,
      },
      {
        headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
      }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
