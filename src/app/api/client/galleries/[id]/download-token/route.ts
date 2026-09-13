import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateDownloadToken } from "@/lib/download-token";
import { handleApiError, ApiError } from "@/lib/api-error";
import { z } from "zod";
import { logGalleryActivity } from "@/lib/analytics";

const requestBodySchema = z.object({
  pin: z.string().optional(),
  photoIds: z.array(z.string().uuid()).optional(),
});

/**
 * POST /api/client/galleries/[id]/download-token
 *
 * Запрос одноразового или ограниченного по времени токена скачивания (ZIP).
 * [id] может быть как UUID галереи, так и её публичным accessToken.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const bodyRaw = await request.json().catch(() => ({}));
    const { pin, photoIds } = requestBodySchema.parse(bodyRaw);

    // 1. Ищем галерею (по UUID или публичному токену доступа)
    const gallery = await prisma.gallery.findFirst({
      where: {
        OR: [{ id: id }, { accessToken: id }],
      },
      select: {
        id: true,
        status: true,
        allowDownload: true,
        pinHash: true,
        expiresAt: true,
      },
    });

    // 2. Проверяем доступность
    if (!gallery || gallery.status !== "ACTIVE") {
      throw ApiError.notFound("Галерея не найдена или недоступна");
    }

    if (gallery.expiresAt && new Date() > new Date(gallery.expiresAt)) {
      return NextResponse.json(
        { error: "Срок действия галереи истёк. Скачивание недоступно." },
        { status: 410 }
      );
    }

    if (!gallery.allowDownload) {
      throw ApiError.forbidden("Скачивание файлов для этой галереи запрещено фотографом");
    }

    // 3. Проверка PIN-кода (защита через сессионную куку)
    if (gallery.pinHash) {
      const cookieStore = await request.cookies;
      const sessionToken = cookieStore.get(`gallery_session_${gallery.id}`)?.value;
      if (!sessionToken) {
        throw ApiError.forbidden("Требуется ввод PIN-кода");
      }
      try {
        const jwt = await import("jsonwebtoken");
        jwt.verify(sessionToken, process.env.JWT_SECRET || "pixora-secret-key");
      } catch {
        throw ApiError.forbidden("Требуется ввод PIN-кода");
      }
    }

    // 4. Генерируем токен (действует 2 часа = 7200 секунд)
    const expiresIn = 7200;
    const token = generateDownloadToken(gallery.id, photoIds, expiresIn);

    await logGalleryActivity({ galleryId: gallery.id, type: "DOWNLOAD_ALL", req: request });

    return NextResponse.json({
      downloadUrl: `/api/client/galleries/${gallery.id}/download?token=${token}`,
      expiresAt: Date.now() + expiresIn * 1000,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
