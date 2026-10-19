
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// Tier Storage Limits
// ─────────────────────────────────────────────────────────────────────────────

/** Лимиты хранилища по тарифам в байтах (синхронизировано со Stripe webhook) */
export const STORAGE_LIMITS_BYTES = {
  FREE:   15   * 1024 * 1024 * 1024,  //  15 GB
  PRO:    250  * 1024 * 1024 * 1024,  // 250 GB
  STUDIO: 1024 * 1024 * 1024 * 1024, //   1 TB
} as const satisfies Record<string, number>;

const FREE_STORAGE_LIMIT_BYTES = BigInt(STORAGE_LIMITS_BYTES.FREE);

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface StorageQuotaInfo {
  usedBytes: bigint;
  limitBytes: bigint;
  availableBytes: bigint;
  usedPercent: number;
  tier: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Core Quota Functions
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Проверяет, не превысит ли загрузка файла квоту хранилища пользователя.
 * Бросает ApiError(402) если места недостаточно.
 *
 * Учитывает:
 *  - `storageUsedBytes` / `storageLimitBytes` из БД
 *  - истёкшие подписки (не ACTIVE/TRIALING) — потолок FREE (2 GB), даже если
 *    лимит в БД ещё не синхронизирован webhook'ом
 *
 * Вызывается ПЕРЕД выдачей presigned upload URL и при финализации загрузки.
 *
 * @param userId        - ID фотографа
 * @param incomingBytes - Размер нового файла (fileSize из запроса)
 */
export async function assertStorageQuota(
  userId: string,
  incomingBytes: number | bigint
): Promise<void> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      storageUsedBytes: true,
      subscriptionTier: true,
      subscriptionStatus: true,
    },
  });

  const incoming =
    typeof incomingBytes === "bigint" ? incomingBytes : BigInt(incomingBytes);

  if (incoming <= BigInt(0)) {
    throw ApiError.badRequest("Размер файла должен быть положительным");
  }

  const { getTierFeatures } = await import("@/lib/tier-limits");
  
  const isSubscriptionActive =
    user.subscriptionTier === "FREE" ||
    user.subscriptionStatus === "ACTIVE" ||
    user.subscriptionStatus === "TRIALING";

  // Use tier limits
  const tierFeatures = getTierFeatures(isSubscriptionActive ? user.subscriptionTier : "FREE");
  const effectiveLimit = BigInt(tierFeatures.storageLimitBytes);

  const projectedUsed = user.storageUsedBytes + incoming;

  if (projectedUsed > effectiveLimit) {
    throw new ApiError(
      403,
      "Сховище переповнено. Перейдіть на тариф Pro або Studio для збільшення обсягу пам'яті."
    );
  }
}

/** @deprecated Используйте assertStorageQuota */
export const assertStorageAvailable = assertStorageQuota;

/**
 * Увеличивает счётчик `storageUsedBytes` пользователя атомарно через `increment`.
 * Вызывается после успешного сохранения Photo в БД.
 */
export async function incrementStorageUsage(
  userId: string,
  deltaBytes: number | bigint
): Promise<void> {
  const delta = typeof deltaBytes === "bigint" ? deltaBytes : BigInt(deltaBytes);
  if (delta <= BigInt(0)) return;

  await prisma.user.update({
    where: { id: userId },
    data: {
      storageUsedBytes: {
        increment: delta,
      },
    },
  });
}

/**
 * Уменьшает счётчик `storageUsedBytes` пользователя.
 * Защищён от ухода в отрицательное значение — минимум 0.
 * Вызывается при удалении Photo или Gallery.
 */
export async function decrementStorageUsage(
  userId: string,
  deltaBytes: number | bigint
): Promise<void> {
  const delta = typeof deltaBytes === "bigint" ? deltaBytes : BigInt(deltaBytes);
  if (delta <= BigInt(0)) return;

  // Используем raw SQL (GREATEST) для атомарного вычитания с защитой от ухода в минус.
  // Это решает проблему race condition, возможную при использовании findUnique -> update
  await prisma.$executeRaw`
    UPDATE users
    SET "storageUsedBytes" = GREATEST(0, "storageUsedBytes" - ${delta}::bigint)
    WHERE id = ${userId}
  `;
}

/** @deprecated Используйте incrementStorageUsage */
export const incrementStorageUsed = incrementStorageUsage;

/** @deprecated Используйте decrementStorageUsage */
export const decrementStorageUsed = decrementStorageUsage;

/**
 * Возвращает текущую информацию о квоте пользователя.
 * Используется в GET /api/auth/me или dashboard-эндпоинтах.
 *
 * @param userId - ID фотографа
 */
export async function getStorageQuotaInfo(
  userId: string
): Promise<StorageQuotaInfo> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      storageUsedBytes: true,
      storageLimitBytes: true,
      subscriptionTier: true,
    },
  });

  const available = user.storageLimitBytes - user.storageUsedBytes;
  const usedPercent =
    user.storageLimitBytes > BigInt(0)
      ? Math.round(
          (Number(user.storageUsedBytes) / Number(user.storageLimitBytes)) * 100
        )
      : 0;

  return {
    usedBytes: user.storageUsedBytes,
    limitBytes: user.storageLimitBytes,
    availableBytes: available < BigInt(0) ? BigInt(0) : available,
    usedPercent,
    tier: user.subscriptionTier,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Reconciliation
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Выполняет сверку и пересчёт реального объёма хранилища пользователя.
 *
 * Суммирует fileSize всех фотографий пользователя (через связь с галереями)
 * и обновляет поле storageUsedBytes актуальным значением.
 * Может использоваться для ручной синхронизации, фоновых cron-задач
 * или автоматического исправления дрифта квот.
 *
 * @param userId - ID фотографа
 * @returns Вычисленный и применённый объём (в байтах)
 */
export async function recalculateUserStorage(userId: string): Promise<bigint> {
  // Считаем сумму всех загруженных файлов пользователя через его галереи
  const aggregate = await prisma.photo.aggregate({
    where: {
      gallery: {
        userId: userId,
      },
    },
    _sum: {
      fileSize: true,
    },
  });

  const actualUsedBytes = aggregate._sum.fileSize
    ? BigInt(aggregate._sum.fileSize)
    : BigInt(0);

  // Обновляем запись пользователя в БД
  await prisma.user.update({
    where: { id: userId },
    data: { storageUsedBytes: actualUsedBytes },
  });

  return actualUsedBytes;
}

export async function getUserStorageStats(userId: string): Promise<{ usedBytes: bigint; limitBytes: bigint; freeBytes: bigint }> {
  // Aggregate real used size
  const agg = await prisma.photo.aggregate({
    where: { gallery: { userId } },
    _sum: { fileSize: true }
  });
  const actualUsed = agg._sum.fileSize ? BigInt(agg._sum.fileSize) : BigInt(0);

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { storageLimitBytes: true }
  });

  const limitBytes = user.storageLimitBytes;
  
  // Sync if needed
  await prisma.user.update({
    where: { id: userId },
    data: { storageUsedBytes: actualUsed }
  });

  const freeBytes = limitBytes - actualUsed;
  return {
    usedBytes: actualUsed,
    limitBytes,
    freeBytes: freeBytes < BigInt(0) ? BigInt(0) : freeBytes,
  };
}

export async function canUploadFile(userId: string, incomingSizeBytes: number): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { storageUsedBytes: true, storageLimitBytes: true, subscriptionTier: true, subscriptionStatus: true }
  });
  if (!user) return false;
  const { getTierFeatures } = await import("@/lib/tier-limits");
  const isSubscriptionActive =
    user.subscriptionTier === "FREE" ||
    user.subscriptionStatus === "ACTIVE" ||
    user.subscriptionStatus === "TRIALING";
  const tierFeatures = getTierFeatures(isSubscriptionActive ? user.subscriptionTier : "FREE");
  const effectiveLimit = BigInt(tierFeatures.storageLimitBytes);
  return user.storageUsedBytes + BigInt(incomingSizeBytes) <= effectiveLimit;
}
