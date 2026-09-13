import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireGalleryOwner } from "@/lib/guards";
import { handleApiError, ApiError } from "@/lib/api-error";
import { z } from "zod";

const createSectionSchema = z.object({
  title: z.string().min(1, "Назва категорії не може бути порожньою").max(100),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    await requireGalleryOwner(request, id);

    const body = await request.json().catch(() => ({}));
    const { title } = createSectionSchema.parse(body);

    const existingCount = await prisma.gallerySection.count({
      where: { galleryId: id },
    });

    const section = await prisma.gallerySection.create({
      data: {
        galleryId: id,
        title,
        position: existingCount,
      },
    });

    return NextResponse.json(section, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
