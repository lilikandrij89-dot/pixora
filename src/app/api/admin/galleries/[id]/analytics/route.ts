import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireGalleryOwner } from "@/lib/guards";
import { handleApiError } from "@/lib/api-error";
import { ActivityType } from "@prisma/client";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const { gallery } = await requireGalleryOwner(request, id);

    // Get all activities for calculation
    const activities = await prisma.galleryActivity.findMany({
      where: { galleryId: gallery.id },
      orderBy: { createdAt: 'desc' }
    });

    // 1. Total views
    const totalViews = activities.filter(a => a.type === ActivityType.VIEW).length;

    // 2. Unique visitors (based on IP from VIEW events)
    const uniqueIPs = new Set(
      activities
        .filter(a => a.type === ActivityType.VIEW && a.ipAddress)
        .map(a => a.ipAddress)
    );
    const uniqueVisitors = uniqueIPs.size;

    // 3. Total downloads
    const totalDownloads = activities.filter(a => 
      a.type === ActivityType.DOWNLOAD_SINGLE || a.type === ActivityType.DOWNLOAD_ALL
    ).length;

    // 4. Recent logs (up to 20)
    const recentLogs = activities.slice(0, 20);

    return NextResponse.json({
      totalViews,
      uniqueVisitors,
      totalDownloads,
      recentLogs
    });
  } catch (error) {
    return handleApiError(error);
  }
}
