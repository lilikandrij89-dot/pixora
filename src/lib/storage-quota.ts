import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// Tier Storage Limits
// ─────────────────────────────────────────────────────────────────────────────

/** Лимиты хранилища по тарифам в байтах */
export const STORAGE_LIMITS_BYTES = {
  FREE:   2  * 1024 * 1024 * 1024,  //   2 GB
  PRO:    50 * 1024 * 1024 * 1024,  //  50 GB
  STUDIO: 200 * 1024 * 1024 * 1024, // 200 GB
} as const satisfies Record<string, number>;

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
 * Проверяет, не превысит ли загрузка файла указанного размера квоту пользователя.
 * Бросает ApiError(402) если места недостаточно.
 *
 * Вызывается ПЕРЕД выдачей presigned upload URL — клиент не должен загружать
 * файл, который потом невозможно будет принять.
 *
 * @param userId        - ID фотографа
 * @param incomingBytes - Размер нового файла (fileSize из запроса)
 */
export async function assertStorageAvailable(
  userId: string,
  incomingBytes: number
): Promise<void> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      storageUsedBytes: true,
      storageLimitBytes: true,
      subscriptionTier: true,
    },
  });

  const incoming = BigInt(incomingBytes);
  const available = user.storageLimitBytes - user.storageUsedBytes;

  if (incoming > available) {
    const usedMb = Number(user.storageUsedBytes) / (1024 * 1024);
    const limitMb = Number(user.storageLimitBytes) / (1024 * 1024);

    throw new ApiError(
      402,
      `Недостаточно места в хранилище. ` +
      `Использовано: ${usedMb.toFixed(1)} МБ из ${limitMb.toFixed(1)} МБ ` +
      `(тариф ${user.subscriptionTier}). ` +
      `Обновите тарифный план для увеличения лимита.`
    );
  }
}

/**
 * Увеличивает счётчик `storageUsedBytes` пользователя атомарно через `increment`.
 * Вызывается после успешного сохранения Photo в БД.
 *
 * @param userId - ID фотографа
 * @param bytes  - Размер добавленного файла (Photo.fileSize)
 */
export async function incrementStorageUsed(
  userId: string,
  bytes: number
): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: {
      storageUsedBytes: {
        increment: BigInt(bytes),
      },
    },
  });
}

/**
 * Уменьшает счётчик `storageUsedBytes` пользователя атомарно через `decrement`.
 * Защищён от ухода в отрицательное значение — минимум 0.
 * Вызывается при удалении Photo или Gallery.
 *
 * @param userId - ID фотографа
 * @param bytes  - Размер удалённого файла
 */
export async function decrementStorageUsed(
  userId: string,
  bytes: number
): Promise<void> {
  // Атомарное уменьшение с floor на 0 через raw SQL, чтобы избежать отрицательных значений
  // при возможных race conditions или несоответствии данных.
  await prisma.$executeRaw`
    UPDATE users
    SET "storageUsedBytes" = GREATEST(0, "storageUsedBytes" - ${BigInt(bytes)}::bigint)
    WHERE id = ${userId}
  `;
}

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
    user.storageLimitBytes > 0n
      ? Math.round(
          (Number(user.storageUsedBytes) / Number(user.storageLimitBytes)) * 100
        )
      : 0;

  return {
    usedBytes: user.storageUsedBytes,
    limitBytes: user.storageLimitBytes,
    availableBytes: available < 0n ? 0n : available,
    usedPercent,
    tier: user.subscriptionTier,
  };
}
