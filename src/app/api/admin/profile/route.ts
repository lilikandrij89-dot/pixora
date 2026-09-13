import { getUserStorageStats } from "@/lib/storage-quota";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { handleApiError, ApiError } from "@/lib/api-error";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) throw ApiError.unauthorized();

    let dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        studioName: true,
        avatarUrl: true,
        logoUrl: true,
        phone: true,
        instagram: true,
        telegram: true,
        website: true,
        customFooter: true,
        subscriptionTier: true,
        subscriptionStatus: true,
        subscriptionPeriodEnd: true,
        cancelAtPeriodEnd: true,
        stripeCustomerId: true,
        storageLimitBytes: true,
        storageUsedBytes: true,
      },
    });

    if (!dbUser) throw ApiError.notFound("Користувача не знайдено");

    // Auto-correction for STUDIO plan limit
    if (dbUser.subscriptionTier === 'STUDIO' && dbUser.storageLimitBytes < BigInt(1099511627776)) {
      await prisma.user.update({
        where: { id: user.id },
        data: { storageLimitBytes: BigInt(1099511627776) }
      });
      dbUser.storageLimitBytes = BigInt(1099511627776);
    }

    // Get accurate storage stats
    const stats = await getUserStorageStats(user.id);

    // Convert BigInt to string for JSON serialization
    return NextResponse.json({
      ...dbUser,
      storageLimitBytes: stats.limitBytes.toString(),
      storageUsedBytes: stats.usedBytes.toString(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) throw ApiError.unauthorized();

    const body = await req.json();
    
    const updateData: any = {};
    const allowedFields = [
      "name", "studioName", "phone", "instagram", "telegram", "website", "customFooter"
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: {
        id: true, name: true, studioName: true, avatarUrl: true, logoUrl: true,
        phone: true, instagram: true, telegram: true, website: true, customFooter: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    return handleApiError(error);
  }
}
