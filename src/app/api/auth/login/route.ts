import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  comparePassword,
  signJwt,
  buildAuthCookieHeader,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validations/auth";
import { handleApiError, ApiError } from "@/lib/api-error";

// POST /api/auth/login
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // 1. Парсинг и валидация тела запроса
    const body: unknown = await request.json();
    const { email, password } = loginSchema.parse(body);

    // 2. Поиск пользователя по email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        studioName: true,
        passwordHash: true,
      },
    });

    // Единое сообщение об ошибке — не раскрываем, что именно неверно
    const INVALID_CREDENTIALS_MSG = "Неверный email или пароль";

    if (!user) {
      throw new ApiError(401, INVALID_CREDENTIALS_MSG);
    }

    // 3. Проверка пароля
    const isPasswordValid = await comparePassword(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new ApiError(401, INVALID_CREDENTIALS_MSG);
    }

    // 4. Генерация JWT и установка HttpOnly cookie
    const token = await signJwt({ userId: user.id, email: user.email });

    const responseBody = {
      id: user.id,
      email: user.email,
      name: user.name,
      studioName: user.studioName,
    };

    const response = NextResponse.json(responseBody, { status: 200 });
    response.headers.set("Set-Cookie", buildAuthCookieHeader(token));

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
