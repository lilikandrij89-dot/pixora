import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireGalleryOwner } from "@/lib/guards";
import { handleApiError, ApiError } from "@/lib/api-error";

/**
 * DELETE /api/admin/galleries/[id]/selections/[selectionId]
 * 
 * Удаляет клиентскую подборку.
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; selectionId: string }> }
): Promise<NextResponse> {
  try {
    const { id: galleryId, selectionId } = await params;

    await requireGalleryOwner(request, galleryId);

    const selection = await prisma.gallerySelection.findUnique({
      where: { id: selectionId },
    });

    if (!selection || selection.galleryId !== galleryId) {
      throw ApiError.notFound("Подборка не найдена");
    }

    await prisma.gallerySelection.delete({
      where: { id: selectionId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
