export type SubscriptionTier = "FREE" | "PRO" | "STUDIO";

export interface TierFeatures {
  name: string;
  priceMonthly: number;
  storageLimitBytes: number;
  storageGb: number;
  storageLimitGb: number;
  maxGalleries: number | null; // null = безліміт
  galleryLifetimeDays: number | null; // null = безстроково, 30 для Free
  mandatorySystemWatermark: boolean; // Обов'язковий водяний знак Pixora
  canCustomWatermark: boolean; // Можливість вимкнути або налаштувати власний
  canLightroomExport: boolean; // 1-клік експорт для Adobe Lightroom
  canPasswordProtect: boolean; // Захист паролем / PIN
  canCustomBranding: boolean; // Власний логотип та контакти фотографа
  canRemoveBranding: boolean; // Повне видалення копірайтів Pixora (White-label)
  customDomain: boolean; // Підтримка кастомного домену
  priorityCdn: boolean; // Пріоритетна віддача через CDN
  canOriginalDownload: boolean; // Скачування оригіналів
  canCustomHandle: boolean; // Персональне ім'я / посилання на портфоліо (/ivanov)
  canCustomSlug: boolean; // Красиві персональні URL галерей (/ivanov/slug)
}

export const TIER_CONFIG: Record<SubscriptionTier, TierFeatures> = {
  FREE: {
    name: "Старт",
    priceMonthly: 0,
    storageLimitBytes: 15 * 1024 * 1024 * 1024, // 15 GB
    storageGb: 15,
    storageLimitGb: 15,
    maxGalleries: 5, // До 5 активних галерей
    galleryLifetimeDays: 30, // 30 днів термін життя галереї
    mandatorySystemWatermark: true, // Системний водяний знак Pixora на прев'ю
    canCustomWatermark: false,
    canLightroomExport: false,
    canPasswordProtect: false,
    canCustomBranding: false,
    canRemoveBranding: false,
    customDomain: false,
    priorityCdn: false,
    canOriginalDownload: false,
    canCustomHandle: false,
    canCustomSlug: false,
  },
  PRO: {
    name: "Профі",
    priceMonthly: 19,
    storageLimitBytes: 250 * 1024 * 1024 * 1024, // 250 GB
    storageGb: 250,
    storageLimitGb: 250,
    maxGalleries: null, // Необмежено
    galleryLifetimeDays: null, // Безстроково
    mandatorySystemWatermark: false,
    canCustomWatermark: true,
    canLightroomExport: true, // Кілер-фіча
    canPasswordProtect: true,
    canCustomBranding: true,
    canRemoveBranding: false,
    customDomain: false,
    priorityCdn: true,
    canOriginalDownload: true,
    canCustomHandle: true,
    canCustomSlug: true,
  },
  STUDIO: {
    name: "Студія",
    priceMonthly: 39,
    storageLimitBytes: 1024 * 1024 * 1024 * 1024, // 1 TB
    storageGb: 1024,
    storageLimitGb: 1024,
    maxGalleries: null, // Необмежено
    galleryLifetimeDays: null, // Безстроково
    mandatorySystemWatermark: false,
    canCustomWatermark: true,
    canLightroomExport: true,
    canPasswordProtect: true,
    canCustomBranding: true,
    canRemoveBranding: true, // 100% White-label
    customDomain: true, // Кастомний домен
    priorityCdn: true,
    canOriginalDownload: true,
    canCustomHandle: true,
    canCustomSlug: true,
  },
};

export function getTierFeatures(tier?: string | null): TierFeatures {
  const normalized = (tier || "FREE").toUpperCase() as SubscriptionTier;
  return TIER_CONFIG[normalized] || TIER_CONFIG.FREE;
}
