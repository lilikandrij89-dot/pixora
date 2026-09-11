import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireGalleryOwner } from "@/lib/guards";
import { handleApiError, ApiError } from "@/lib/api-error";

/**
 * GET /api/admin/galleries/[id]/selections/[selectionId]/export
 * 
 * Экспорт списка файлов подборки (txt, csv, json).
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; selectionId: string }> }
): Promise<Response> {
  try {
    const { id: galleryId, selectionId } = await params;
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") || "txt";

    await requireGalleryOwner(request, galleryId);

    const selection = await prisma.gallerySelection.findUnique({
      where: { id: selectionId },
    });

    if (!selection || selection.galleryId !== galleryId) {
      throw ApiError.notFound("Подборка не найдена");
    }

    const photos = await prisma.photo.findMany({
      where: {
        id: { in: selection.photoIds || [] },
        galleryId,
      },
      select: { id: true, originalName: true, fileSize: true },
    });

    const safeClientName = selection.clientName.replace(/[^a-zA-Z0-9а-яА-ЯёЁ_-]/g, "_");

    if (format === "json") {
      return NextResponse.json(photos);
    }

    if (format === "csv") {
      let csv = "Index,OriginalFileName,PhotoId,FileSizeBytes\n";
      photos.forEach((p, index) => {
        csv += `${index + 1},${p.originalName},${p.id},${p.fileSize}\n`;
      });

      return new Response(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="selection-${safeClientName}.csv"`,
        },
      });
    }

    // Default: txt
    const names = photos.map((p) => p.originalName).join(", ");
    return new Response(names, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="selection-${safeClientName}.txt"`,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
