import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { handleApiError, ApiError } from "@/lib/api-error";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) throw ApiError.unauthorized();

    const body = await req.json();
    const { plan } = body;

    if (!["FREE", "PRO", "STUDIO"].includes(plan)) {
      throw ApiError.badRequest("Невідомий тарифний план");
    }

    // Set storage limits based on plan
    let storageLimitBytes = BigInt(5 * 1024 * 1024 * 1024); // 5 GB default
    if (plan === "PRO") storageLimitBytes = BigInt(50 * 1024 * 1024 * 1024); // 50 GB
    else if (plan === "STUDIO") storageLimitBytes = BigInt(500 * 1024 * 1024 * 1024); // 500 GB

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        subscriptionTier: plan,
        storageLimitBytes,
      },
      select: {
        subscriptionTier: true,
        storageLimitBytes: true,
        storageUsedBytes: true,
      },
    });

    return NextResponse.json({
      ...updatedUser,
      storageLimitBytes: updatedUser.storageLimitBytes.toString(),
      storageUsedBytes: updatedUser.storageUsedBytes.toString(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
