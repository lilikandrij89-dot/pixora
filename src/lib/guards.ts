import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, SafeUser } from "@/lib/auth";
import { ApiError } from "@/lib/api-error";
import { verifyJwt } from "@/lib/auth";

// ─────────────────────────────────────────────────────────────────────────────
// Billing User Type
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Расширение SafeUser для billing-роутов.
 * Содержит Stripe-поля, необходимые для checkout / portal.
 */
export type BillingUser = SafeUser & {
  stripeCustomerId: string | null;
  subscriptionTier: string;
  subscriptionStatus: string;
  storageLimitBytes: bigint;
  storageUsedBytes: bigint;
};

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface GalleryOwnershipContext {
  user: SafeUser;
  gallery: {
    id: string;
    userId: string;
    title: string;
    status: string;
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Guard
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Общий guard для защищённых роутов фотографа.
 *
 * Выполняет:
 *  1. Аутентификацию — извлекает текущего пользователя из сессии (401 если нет).
 *  2. Поиск галереи по `galleryId` (404 если не найдена).
 *  3. Проверку владения — `gallery.userId === user.id` (403 если чужая).
 *
 * @param request   - Next.js Request (для извлечения cookie/header)
 * @param galleryId - ID галереи из URL-параметра
 * @returns GalleryOwnershipContext с пользователем и галереей
 * @throws ApiError(401 | 403 | 404)
 */
export async function requireGalleryOwner(
  request: NextRequest,
  galleryId: string
): Promise<GalleryOwnershipContext> {
  // 1. Аутентификация
  let user = await getCurrentUser(request);
  if (!user) {
    throw new ApiError(401, "Не авторизован");
  }

  // 2. Поиск галереи
  const gallery = await prisma.gallery.findUnique({
    where: { id: galleryId },
    select: {
      id: true,
      userId: true,
      title: true,
      status: true,
    },
  });

  if (!gallery) {
    throw new ApiError(404, "Галерея не найдена");
  }

  // 3. Проверка владения
  if (gallery.userId !== user.id) {
    // 403, а не 404 — галерея найдена, но у пользователя нет доступа к ней
    throw new ApiError(403, "Доступ запрещён");
  }

  return { user, gallery };
}

// ─────────────────────────────────────────────────────────────────────────────
// requireAuth — простая проверка аутентификации (без галереи)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Guard для эндпоинтов, требующих только авторизации (без владения ресурсом).
 * Возвращает `BillingUser` — SafeUser + поля подписки и Stripe.
 *
 * Используется в billing-роутах, где нужен stripeCustomerId / subscriptionTier.
 *
 * @throws ApiError(401) если пользователь не аутентифицирован
 */
export async function requireAuth(request: NextRequest): Promise<BillingUser> {
  // 1. Извлекаем payload из cookie или Authorization header
  const cookieToken = request.cookies.get("pixora_token")?.value ?? null;
  const headerToken = (() => {
    const h = request.headers.get("Authorization");
    return h?.startsWith("Bearer ") ? h.slice(7) : null;
  })();

  const token = cookieToken ?? headerToken;
  if (!token) throw ApiError.unauthorized();

  const payload = await verifyJwt(token);
  if (!payload) throw ApiError.unauthorized("Сессия истекла или токен невалиден");

  // 2. Загружаем пользователя с полями Stripe + квота
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      name: true,
      studioName: true,
      createdAt: true,
      updatedAt: true,
      // Stripe & billing
      stripeCustomerId: true,
      subscriptionTier: true,
      subscriptionStatus: true,
      storageLimitBytes: true,
      storageUsedBytes: true,
    },
  });

  if (!user) throw ApiError.unauthorized("Пользователь не найден");

  return user as BillingUser;
}
