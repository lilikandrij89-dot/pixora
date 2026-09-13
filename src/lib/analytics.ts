import { prisma } from '@/lib/prisma';
import { ActivityType } from '@prisma/client';
import { NextRequest } from 'next/server';

interface LogActivityParams {
  galleryId: string;
  type: ActivityType;
  req?: NextRequest;
  metadata?: Record<string, any>;
}

export async function logGalleryActivity({ galleryId, type, req, metadata }: LogActivityParams) {
  try {
    const ip = req?.headers.get('x-forwarded-for')?.split(',')[0] || req?.headers.get('x-real-ip') || 'unknown';
    const userAgent = req?.headers.get('user-agent') || 'unknown';

    await prisma.galleryActivity.create({
      data: {
        galleryId,
        type,
        ipAddress: ip,
        userAgent,
        metadata: metadata || {},
      },
    });
  } catch (error) {
    console.error('[Analytics Error]:', error);
  }
}
