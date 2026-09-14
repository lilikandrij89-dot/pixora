export type SubscriptionTier = "FREE" | "PRO" | "STUDIO";

export interface TierFeatures {
  storageLimitBytes: number;
  maxGalleries: number | null; // null = безліміт
  canCustomWatermark: boolean;
  canRemoveBranding: boolean;
  canOriginalDownload: boolean;
  priorityZip: boolean;
  customDomain: boolean;
}

export const TIER_CONFIG: Record<SubscriptionTier, TierFeatures> = {
  FREE: {
    storageLimitBytes: 5 * 1024 * 1024 * 1024, // 5 GB
    maxGalleries: 3,
    canCustomWatermark: false,
    canRemoveBranding: false,
    canOriginalDownload: false,
    priorityZip: false,
    customDomain: false,
  },
  PRO: {
    storageLimitBytes: 100 * 1024 * 1024 * 1024, // 100 GB
    maxGalleries: null,
    canCustomWatermark: true,
    canRemoveBranding: true,
    canOriginalDownload: true,
    priorityZip: false,
    customDomain: false,
  },
  STUDIO: {
    storageLimitBytes: 1024 * 1024 * 1024 * 1024, // 1 TB
    maxGalleries: null,
    canCustomWatermark: true,
    canRemoveBranding: true,
    canOriginalDownload: true,
    priorityZip: true,
    customDomain: true,
  },
};

export function getTierFeatures(tier?: string | null): TierFeatures {
  const normalized = (tier || "FREE").toUpperCase() as SubscriptionTier;
  return TIER_CONFIG[normalized] || TIER_CONFIG.FREE;
}
