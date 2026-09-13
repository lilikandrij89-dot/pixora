import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  signJwt,
  buildAuthCookieHeader,
} from "@/lib/auth";
import { registerSchema } from "@/lib/validations/auth";
import { handleApiError, ApiError } from "@/lib/api-error";

// POST /api/auth/register
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // 1. Парсинг и валидация тела запроса
    const body: unknown = await request.json();
    const { email, password, name, studioName } = registerSchema.parse(body);

    // 2. Проверка уникальности email
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      throw new ApiError(409, "Пользователь с таким email уже существует");
    }

    // 3. Хеширование пароля и создание пользователя
    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        studioName: studioName ?? null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        studioName: true,
      },
    });

    // 4. Генерация JWT и установка HttpOnly cookie
    const token = await signJwt({ userId: user.id, email: user.email });

    const response = NextResponse.json(user, { status: 201 });
    response.headers.set("Set-Cookie", buildAuthCookieHeader(token));

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
