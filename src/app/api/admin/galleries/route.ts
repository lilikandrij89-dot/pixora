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
    if (!user) throw new ApiError(401, "Не авторизован");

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
        maxSelectionCount: true,
        isSelectionLocked: true,
        allowDownload: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { photos: true },
        },
      },
    });

    return NextResponse.json(galleries);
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
    if (!user) throw new ApiError(401, "Не авторизован");

    const body: unknown = await request.json();
    const data = createGallerySchema.parse(body);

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
      },
    });

    return NextResponse.json(gallery, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
