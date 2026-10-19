import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";

// GET /api/auth/me
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const user = await getCurrentUser(request);

    if (!user) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const { getTierFeatures } = await import("@/lib/tier-limits");
    const tierFeatures = getTierFeatures(user.subscriptionTier);

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
      studioName: user.studioName,
      avatarUrl: user.avatarUrl,
      logoUrl: user.logoUrl,
      handle: user.handle,
      createdAt: user.createdAt,
      subscriptionTier: user.subscriptionTier,
      subscriptionStatus: user.subscriptionStatus,
      storageUsedBytes: user.storageUsedBytes ? Number(user.storageUsedBytes) : 0,
      storageLimitBytes: user.storageLimitBytes ? Number(user.storageLimitBytes) : tierFeatures.storageLimitBytes,
      tierFeatures: {
        name: tierFeatures.name,
        priceMonthly: tierFeatures.priceMonthly,
        storageLimitGb: tierFeatures.storageLimitGb,
        maxGalleries: tierFeatures.maxGalleries,
        galleryLifetimeDays: tierFeatures.galleryLifetimeDays,
        canLightroomExport: tierFeatures.canLightroomExport,
        mandatorySystemWatermark: tierFeatures.mandatorySystemWatermark,
        canRemoveBranding: tierFeatures.canRemoveBranding,
        canCustomHandle: tierFeatures.canCustomHandle,
        canCustomSlug: tierFeatures.canCustomSlug,
      }
    });
  } catch (error) {
    return handleApiError(error);
  }
}
