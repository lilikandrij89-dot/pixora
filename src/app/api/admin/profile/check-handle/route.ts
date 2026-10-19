import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { handleApiError, ApiError } from "@/lib/api-error";
import { validateHandle } from "@/lib/slugs";
import { getTierFeatures } from "@/lib/tier-limits";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const user = await getCurrentUser(request);
    if (!user) throw ApiError.unauthorized();

    const { searchParams } = new URL(request.url);
    const handle = searchParams.get("handle")?.toLowerCase().trim() || "";

    if (!handle) {
      return NextResponse.json({ available: false, error: "Вкажіть нікнейм" });
    }

    const tierFeatures = getTierFeatures(user.subscriptionTier);
    if (!tierFeatures.canCustomHandle) {
      return NextResponse.json({
        available: false,
        isTierRestricted: true,
        error: "Персональні адреси доступні виключно на тарифах «Профі» та «Студія».",
      });
    }

    const validation = validateHandle(handle);
    if (!validation.valid) {
      return NextResponse.json({
        available: false,
        error: validation.error,
      });
    }

    // Check if taken by another photographer
    const existing = await prisma.user.findFirst({
      where: {
        handle,
        id: { not: user.id },
      },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json({
        available: false,
        error: "Цей нікнейм уже зайнятий іншим фотографом",
      });
    }

    return NextResponse.json({
      available: true,
      handle,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
