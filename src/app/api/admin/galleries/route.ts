import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createGallerySchema } from "@/lib/validations/gallery";
import { handleApiError, ApiError } from "@/lib/api-error";
import { getTierFeatures } from "@/lib/tier-limits";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/galleries
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Повертає всі галереї поточного фотографа, відсортовані за датою створення
 * (нові першими), з кількістю фото в кожній.
 * Для тарифу «Старт» автоматично перевіряє 30-денний термін життя та архівує прострочені.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const user = await getCurrentUser(request);
    
    if (!user) {
      throw ApiError.unauthorized("Будь ласка, увійдіть у систему");
    }

    // Автоматична перевірка 30-денного терміну для безкоштовного тарифу «Старт»
    if (user.subscriptionTier === "FREE") {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      await prisma.gallery.updateMany({
        where: {
          userId: user.id,
          status: { not: "ARCHIVED" },
          OR: [
            { createdAt: { lt: thirtyDaysAgo } },
            { expiresAt: { not: null, lt: new Date() } }
          ]
        },
        data: {
          status: "ARCHIVED"
        }
      });
    }

    const galleries = await prisma.gallery.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        clientName: true,
        shootDate: true,
        accessToken: true,
        slug: true,
        mode: true,
        status: true,
        expiresAt: true,
        watermarkEnabled: true,
        maxSelectionCount: true,
        isSelectionLocked: true,
        allowDownload: true,
        allowSelection: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { photos: true, selections: true, activities: true },
        },
        photos: {
          orderBy: { sortOrder: "asc" },
          take: 1,
          select: {
            previewKey: true,
          }
        },
        selections: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            clientName: true,
            photoIds: true,
          }
        }
      },
    });

    const now = new Date();
    const galleriesWithCovers = await Promise.all(galleries.map(async (g) => {
      let coverUrl = null;
      if (g.photos.length > 0) {
        const { getPublicUrl, getPresignedDownloadUrl } = await import("@/lib/s3");
        coverUrl = getPublicUrl(g.photos[0].previewKey) ?? 
          (await getPresignedDownloadUrl(g.photos[0].previewKey, "cover.jpg", 3600).catch(() => null));
      }
      const { photos, ...rest } = g;
      
      const isExpired = user.subscriptionTier === "FREE" && (
        g.status === "ARCHIVED" || 
        (g.expiresAt ? new Date(g.expiresAt) < now : false) ||
        (now.getTime() - new Date(g.createdAt).getTime() > 30 * 24 * 60 * 60 * 1000)
      );

      return { 
        ...rest, 
        coverUrl,
        isExpired,
        requiresUpgrade: isExpired
      };
    }));

    return NextResponse.json(galleriesWithCovers);
  } catch (error) {
    return handleApiError(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/admin/galleries
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Створює нову галерею для поточного фотографа згідно з лімітами його тарифу.
 *
 * Тариф «Старт»: до 5 активних галерей, 30 днів термін життя, системний водяний знак.
 * Тарифи «Профі» та «Студія»: необмежено галерей, безстроково, повний контроль.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      throw ApiError.unauthorized("Будь ласка, увійдіть у систему");
    }

    const body: unknown = await request.json();
    const data = createGallerySchema.parse(body);

    const tierFeatures = getTierFeatures(user.subscriptionTier);

    if (user.subscriptionTier === "FREE") {
      const activeGalleriesCount = await prisma.gallery.count({
        where: { 
          userId: user.id,
          status: { not: "ARCHIVED" }
        }
      });
      
      const maxAllowed = tierFeatures.maxGalleries ?? 5;
      if (activeGalleriesCount >= maxAllowed) {
        return NextResponse.json(
          { 
            error: `Досягнуто ліміту тарифу «Старт» (максимум ${maxAllowed} активних галерей). Оновіть тариф до Профі для необмеженої кількості галерей.`,
            code: "LIMIT_REACHED"
          },
          { status: 403 }
        );
      }
    }

    // Для тарифу «Старт» жорстко встановлюємо 30 днів життя та системний водяний знак
    const expiresAt = user.subscriptionTier === "FREE"
      ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      : (data.expiresAt ?? null);

    const watermarkEnabled = user.subscriptionTier === "FREE"
      ? true
      : (data.watermarkEnabled ?? false);

    // Персональний slug для тарифів Профі та Студія
    let finalSlug: string | null = null;
    if (tierFeatures.canCustomSlug) {
      const { slugify } = await import("@/lib/slugs");
      const baseSlug = slugify(data.slug || data.title) || nanoid(8).toLowerCase();
      let candidateSlug = baseSlug;
      let counter = 1;
      while (await prisma.gallery.findFirst({ where: { userId: user.id, slug: candidateSlug }, select: { id: true } })) {
        candidateSlug = `${baseSlug}-${counter}`;
        counter++;
      }
      finalSlug = candidateSlug;
    }

    const accessToken = nanoid(12);

    const gallery = await prisma.gallery.create({
      data: {
        userId: user.id,
        title: data.title,
        slug: finalSlug,
        clientName: data.clientName ?? null,
        shootDate: data.shootDate ?? null,
        accessToken,
        mode: data.mode,
        status: "DRAFT",
        maxSelectionCount: data.maxSelectionCount ?? null,
        allowDownload: data.allowDownload,
        watermarkEnabled,
        watermarkText: user.subscriptionTier === "FREE" ? "PIXORA" : (data.watermarkText ?? null),
        expiresAt,
      },
    });

    return NextResponse.json(gallery, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
