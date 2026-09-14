import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createGallerySchema } from "@/lib/validations/gallery";
import { handleApiError, ApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/galleries
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Возвращает все галереи текущего фотографа, отсортированные по дате создания
 * (новые первыми), с количеством фото в каждой.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const user = await getCurrentUser(request);
    
    if (!user) {
      throw ApiError.unauthorized("Пожалуйста, войдите в систему");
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

    const galleriesWithCovers = await Promise.all(galleries.map(async (g) => {
      let coverUrl = null;
      if (g.photos.length > 0) {
        const { getPublicUrl, getPresignedDownloadUrl } = await import("@/lib/s3");
        coverUrl = getPublicUrl(g.photos[0].previewKey) ?? 
          (await getPresignedDownloadUrl(g.photos[0].previewKey, "cover.jpg", 3600).catch(() => null));
      }
      const { photos, ...rest } = g;
      return { ...rest, coverUrl };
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
 * Создаёт новую галерею для текущего фотографа.
 *
 * Автоматически генерирует `accessToken` — 12-символьный криптостойкий
 * токен через nanoid, используется в публичных URL клиента.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      throw ApiError.unauthorized("Пожалуйста, войдите в систему");
    }

    const body: unknown = await request.json();
    const data = createGallerySchema.parse(body);

    if (user.subscriptionTier === "FREE") {
      const galleriesCount = await prisma.gallery.count({
        where: { userId: user.id }
      });
      
      const FREE_GALLERY_LIMIT = 3;
      if (galleriesCount >= FREE_GALLERY_LIMIT) {
        return NextResponse.json(
          { 
            error: "Досягнуто ліміту безкоштовного тарифу (максимум 3 галереї). Оновіть тариф до Pro, щоб створювати більше альбомів.",
            code: "LIMIT_REACHED"
          },
          { status: 403 }
        );
      }
    }

    // Генерируем уникальный токен. В крайне редком случае коллизии
    // БД бросит Prisma P2002 (unique constraint) — это приемлемо.
    const accessToken = nanoid(12);

    const gallery = await prisma.gallery.create({
      data: {
        userId: user.id,
        title: data.title,
        clientName: data.clientName ?? null,
        shootDate: data.shootDate ?? null,
        accessToken,
        mode: data.mode,
        status: "DRAFT",
        maxSelectionCount: data.maxSelectionCount ?? null,
        allowDownload: data.allowDownload,
        watermarkEnabled: data.watermarkEnabled ?? false,
        expiresAt: data.expiresAt ?? null,
      },
    });

    return NextResponse.json(gallery, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
