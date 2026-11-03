import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPresignedDownloadUrl, getPublicUrl, getPresignedViewUrl } from "@/lib/s3";
import { handleApiError, ApiError } from "@/lib/api-error";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: tokenOrId } = await params;
    const { searchParams } = new URL(request.url);
    const photoIdsParam = searchParams.get("photoIds");
    const sectionId = searchParams.get("sectionId");

    const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(tokenOrId);

    const gallery = await prisma.gallery.findFirst({
      where: isUuid ? { id: tokenOrId } : { accessToken: tokenOrId },
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
        allowDownload: true,
        expiresAt: true,
        user: { select: { subscriptionTier: true } },
      },
    });

    if (!gallery) {
      throw ApiError.notFound("Галерея не знайдена або доступ обмежено");
    }

    const isFree = gallery.user.subscriptionTier === "FREE";
    const isExpired =
      gallery.status === "ARCHIVED" ||
      (gallery.expiresAt ? new Date() > new Date(gallery.expiresAt) : false) ||
      (isFree && Date.now() - new Date(gallery.createdAt).getTime() > 30 * 24 * 60 * 60 * 1000);

    if (isExpired) {
      return NextResponse.json(
        { error: "Термін зберігання галереї вичерпано. Скачування недоступне." },
        { status: 403 }
      );
    }

    if (!gallery.allowDownload) {
      throw ApiError.forbidden("Завантаження відключено фотографом");
    }

    const { getTierFeatures } = await import("@/lib/tier-limits");
    const tierFeatures = getTierFeatures(gallery.user.subscriptionTier);

    let photoFilter: any = { galleryId: gallery.id };
    if (photoIdsParam) {
      const ids = photoIdsParam.split(",").map((s) => s.trim()).filter(Boolean);
      photoFilter.id = { in: ids };
    } else if (sectionId && sectionId !== "all") {
      photoFilter.sectionId = sectionId;
    }

    const photos = await prisma.photo.findMany({
      where: photoFilter,
      select: {
        id: true,
        originalName: true,
        masterKey: true,
        previewKey: true,
        fileSize: true,
      },
    });

    photos.sort((a, b) =>
      (a.originalName || "").localeCompare(b.originalName || "", undefined, {
        numeric: true,
        sensitivity: "base",
      })
    );

    // Resolve direct download URLs from Cloudflare R2
    const items = await Promise.all(
      photos.map(async (photo) => {
        const key = tierFeatures.canOriginalDownload && photo.masterKey
          ? photo.masterKey
          : (photo.previewKey || photo.masterKey);

        if (!key) return null;

        let url: string | null = null;
        if (tierFeatures.canOriginalDownload && photo.masterKey) {
          url = await getPresignedDownloadUrl(photo.masterKey, photo.originalName, 7200);
        } else {
          url = getPublicUrl(key) ?? (await getPresignedViewUrl(key, 7200).catch(() => null));
        }

        return {
          id: photo.id,
          name: photo.originalName,
          url,
          size: photo.fileSize,
        };
      })
    );

    const validItems = items.filter((item): item is NonNullable<typeof item> => Boolean(item && item.url));

    return NextResponse.json({
      success: true,
      galleryTitle: gallery.title,
      photos: validItems,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
