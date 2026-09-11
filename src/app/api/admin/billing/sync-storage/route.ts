import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { recalculateUserStorage } from "@/lib/storage-quota";
import { handleApiError, ApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/admin/billing/sync-storage
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Эндпоинт для ручного (или инициированного клиентом) пересчёта квоты хранилища.
 * Вызывает recalculateUserStorage, который суммирует размеры всех фотографий
 * пользователя в БД и актуализирует поле storageUsedBytes.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // 1. Проверяем авторизацию текущего пользователя
    const sessionUser = await getCurrentUser(request);
    if (!sessionUser) {
      throw ApiError.unauthorized();
    }

    // 2. Выполняем пересчёт квоты (источник истины — БД)
    const actualBytes = await recalculateUserStorage(sessionUser.id);

    // 3. Возвращаем успешный результат, приводя BigInt к Number (безопасно для JSON)
    return NextResponse.json({
      success: true,
      actualUsedBytes: Number(actualBytes),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
