import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireGalleryOwner } from "@/lib/guards";
import { handleApiError } from "@/lib/api-error";

/**
 * GET /api/admin/galleries/[id]/selections
 *
 * Список всех клиентских подборок по галерее (для фотографа).
 * Требует авторизации и владения галереей.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id: galleryId } = await params;

    // Проверка авторизации и владения галереей
    await requireGalleryOwner(request, galleryId);

    const selections = await prisma.gallerySelection.findMany({
      where: { galleryId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        clientName: true,
        clientEmail: true,
        comment: true,
        photoIds: true,
        createdAt: true,
      },
    });

    const allPhotoIds = Array.from(new Set(selections.flatMap(s => s.photoIds || [])));

    const photos = await prisma.photo.findMany({
      where: { id: { in: allPhotoIds } },
      select: { id: true, originalName: true, previewKey: true, width: true, height: true, fileSize: true }
    });

    const photoMap = new Map(photos.map(p => [p.id, p]));

    return NextResponse.json({
      success: true,
      selections: selections.map((s) => ({
        ...s,
        photoCount: Array.isArray(s.photoIds) ? s.photoIds.length : 0,
        selectedPhotos: (s.photoIds || []).map(id => photoMap.get(id)).filter(Boolean),
      })),
      total: selections.length,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
