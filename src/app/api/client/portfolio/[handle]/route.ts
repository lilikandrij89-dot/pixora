import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPublicUrl, getPresignedViewUrl } from "@/lib/s3";
import { getTierFeatures } from "@/lib/tier-limits";
import { RESERVED_HANDLES } from "@/lib/slugs";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ handle: string }> }
): Promise<NextResponse> {
  try {
    const { handle: rawHandle } = await params;
    const handle = rawHandle?.toLowerCase().trim();

    if (!handle || RESERVED_HANDLES.has(handle)) {
      return NextResponse.json({ error: "Портфоліо не знайдено" }, { status: 404 });
    }

    const photographer = await prisma.user.findUnique({
      where: { handle },
      select: {
        id: true,
        name: true,
        studioName: true,
        avatarUrl: true,
        logoUrl: true,
        phone: true,
        instagram: true,
        telegram: true,
        website: true,
        customFooter: true,
        subscriptionTier: true,
        galleries: {
          where: {
            status: "ACTIVE", // Лише активні опубліковані галереї
          },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            title: true,
            slug: true,
            accessToken: true,
            shootDate: true,
            allowDownload: true,
            createdAt: true,
            photos: {
              orderBy: { sortOrder: "asc" },
              take: 1,
              select: {
                previewKey: true,
                thumbKey: true,
              },
            },
            _count: {
              select: { photos: true },
            },
          },
        },
      },
    });

    if (!photographer) {
      return NextResponse.json({ error: "Фотографа не знайдено" }, { status: 404 });
    }

    const tierFeatures = getTierFeatures(photographer.subscriptionTier);
    if (!tierFeatures.canCustomHandle) {
      return NextResponse.json(
        {
          error: "TIER_RESTRICTED",
          message: "Персональна сторінка-портфоліо наразі доступна на тарифах «Профі» та «Студія».",
          tier: photographer.subscriptionTier,
        },
        { status: 403 }
      );
    }

    // Process gallery covers
    const galleriesWithCovers = await Promise.all(
      photographer.galleries.map(async (g) => {
        let coverUrl: string | null = null;
        if (g.photos[0]) {
          const key = g.photos[0].previewKey || g.photos[0].thumbKey;
          if (key) {
            coverUrl =
              getPublicUrl(key) ??
              (await getPresignedViewUrl(key).catch(() => null));
          }
        }

        return {
          id: g.id,
          title: g.title,
          slug: g.slug,
          accessToken: g.accessToken,
          shootDate: g.shootDate,
          allowDownload: g.allowDownload,
          createdAt: g.createdAt,
          photoCount: g._count.photos,
          coverUrl,
        };
      })
    );

    return NextResponse.json({
      photographer: {
        id: photographer.id,
        name: photographer.name,
        studioName: photographer.studioName,
        avatarUrl: photographer.avatarUrl,
        logoUrl: photographer.logoUrl,
        phone: photographer.phone,
        instagram: photographer.instagram,
        telegram: photographer.telegram,
        website: photographer.website,
        customFooter: photographer.customFooter,
        subscriptionTier: photographer.subscriptionTier,
        handle,
      },
      galleries: galleriesWithCovers,
      totalGalleries: galleriesWithCovers.length,
    });
  } catch (error) {
    console.error("Portfolio fetch error:", error);
    return NextResponse.json({ error: "Помилка сервера" }, { status: 500 });
  }
}
