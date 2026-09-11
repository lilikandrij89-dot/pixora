import { NextResponse } from "next/server";
import { ZodError } from "zod";

// ─────────────────────────────────────────────────────────────────────────────
// Centralized API Error Handling
// ─────────────────────────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }

  // ── Static factories ──────────────────────────────────────────────────────

  static badRequest(message: string): ApiError {
    return new ApiError(400, message);
  }

  static unauthorized(message = "Не авторизован"): ApiError {
    return new ApiError(401, message);
  }

  static forbidden(message = "Доступ запрещён"): ApiError {
    return new ApiError(403, message);
  }

  static notFound(message = "Не найдено"): ApiError {
    return new ApiError(404, message);
  }
}

/**
 * Стандартный обработчик ошибок для Route Handlers.
 * Различает: ZodError (422), ApiError (кастомный статус), прочие (500).
 */
export function handleApiError(error: unknown): NextResponse {
  // Ошибка валидации Zod
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Ошибка валидации",
        details: error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  // Кастомная ошибка приложения
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.statusCode });
  }

  // Неизвестная ошибка — логируем и возвращаем 500
  console.error("[API Error]", error);
  return NextResponse.json(
    { error: "Внутренняя ошибка сервера" },
    { status: 500 }
  );
}

/**
 * Хелпер для успешных ответов с единым форматом.
 */
export function apiSuccess<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}
