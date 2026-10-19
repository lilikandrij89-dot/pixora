import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireGalleryOwner } from "@/lib/guards";
import { handleApiError, ApiError } from "@/lib/api-error";
import { getTierFeatures } from "@/lib/tier-limits";

/**
 * GET /api/admin/galleries/[id]/selections/[selectionId]/export
 * 
 * Експорт відбору для Adobe Lightroom (txt, csv, json, lrsmcol).
 * Доступний виключно для користувачів тарифів «Профі» та «Студія».
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; selectionId: string }> }
): Promise<Response> {
  try {
    const { id: galleryId, selectionId } = await params;
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") || "txt";

    const { user } = await requireGalleryOwner(request, galleryId);

    const tierFeatures = getTierFeatures(user.subscriptionTier);
    if (!tierFeatures.canLightroomExport) {
      return NextResponse.json(
        {
          error: "TIER_RESTRICTED",
          message: "Кілер-фіча «Експорт відбору для Lightroom в 1 клік» доступна виключно на тарифах Профі та Студія. Оновіть тариф, щоб розблокувати миттєвий експорт.",
          requiredTier: "PRO"
        },
        { status: 403 }
      );
    }

    const selection = await prisma.gallerySelection.findUnique({
      where: { id: selectionId },
    });

    if (!selection || selection.galleryId !== galleryId) {
      throw ApiError.notFound("Відбір не знайдено");
    }

    const photos = await prisma.photo.findMany({
      where: {
        id: { in: selection.photoIds || [] },
        galleryId,
      },
      select: { id: true, originalName: true, fileSize: true },
    });

    const safeClientName = selection.clientName.replace(/[^a-zA-Z0-9а-яА-ЯёЁіІїЇєЄ_-]/g, "_");
    const rawNames = photos.map((p) => p.originalName);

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

    if (format === "lrsmcol") {
      // Lightroom Smart Collection XML
      const lrsmcol = `s = {
	id = "${selection.id}",
	internalName = "Pixora_${safeClientName}",
	title = "Pixora - ${selection.clientName}",
	type = "LibrarySmartCollection",
	value = {
		{
			criteria = "filename",
			operation = "any",
			value = "${rawNames.join(' ')}",
			value2 = "",
		},
		combine = "union",
	},
	version = 0,
}`;

      return new Response(lrsmcol, {
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": `attachment; filename="selection-${safeClientName}.lrsmcol"`,
        },
      });
    }

    // Default: txt (Lightroom comma-separated search string)
    const names = rawNames.join(", ");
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
