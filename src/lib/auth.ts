import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const BCRYPT_SALT_ROUNDS = 12;
const JWT_EXPIRES_IN = "7d";
const COOKIE_NAME = "pixora_token";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface JwtPayload {
  userId: string;
  email: string;
}

/** Пользователь без passwordHash — безопасно возвращать клиенту */
export type SafeUser = {
  id: string;
  email: string;
  name: string;
  studioName: string | null;
  createdAt: Date;
  updatedAt: Date;
};

// ─────────────────────────────────────────────────────────────────────────────
// Password Utilities
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Хеширует пароль с помощью bcrypt (12 раундов).
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

/**
 * Сравнивает открытый пароль с хешем bcrypt.
 * Защищена от timing-атак через constant-time сравнение bcrypt.
 */
export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ─────────────────────────────────────────────────────────────────────────────
// JWT Utilities
// ─────────────────────────────────────────────────────────────────────────────

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Переменная окружения JWT_SECRET не задана");
  }
  return secret;
}

/**
 * Создаёт подписанный JWT с полезной нагрузкой { userId, email }.
 * Срок жизни — 7 дней.
 */
export function signJwt(payload: JwtPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: JWT_EXPIRES_IN });
}

/**
 * Верифицирует JWT и возвращает расшифрованный payload.
 * При любой ошибке (истёк, невалидная подпись) возвращает null.
 */
export function verifyJwt(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as JwtPayload & {
      iat: number;
      exp: number;
    };
    return { userId: decoded.userId, email: decoded.email };
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Session Helper
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Извлекает текущего пользователя из запроса.
 *
 * Порядок поиска токена:
 *   1. HttpOnly cookie `pixora_token`
 *   2. Заголовок `Authorization: Bearer <token>`
 *
 * Возвращает SafeUser (без passwordHash) или null если сессия невалидна.
 */
export async function getCurrentUser(
  request: NextRequest
): Promise<SafeUser | null> {
  // 1. Пробуем cookie
  let token = request.cookies.get(COOKIE_NAME)?.value ?? null;

  // 2. Пробуем Authorization header
  if (!token) {
    const authHeader = request.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.slice(7);
    }
  }

  if (!token) return null;

  // Верифицируем токен
  const payload = verifyJwt(token);
  if (!payload) return null;

  // Загружаем пользователя из БД (актуальные данные + исключаем passwordHash)
  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        studioName: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Cookie Helpers
// ─────────────────────────────────────────────────────────────────────────────

const SEVEN_DAYS_SECONDS = 60 * 60 * 24 * 7;

/**
 * Возвращает строку `Set-Cookie` для установки HttpOnly cookie с токеном.
 */
export function buildAuthCookieHeader(token: string): string {
  const isProduction = process.env.NODE_ENV === "production";
  const parts = [
    `${COOKIE_NAME}=${token}`,
    `Max-Age=${SEVEN_DAYS_SECONDS}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (isProduction) parts.push("Secure");
  return parts.join("; ");
}

/**
 * Возвращает строку `Set-Cookie` для очистки (удаления) cookie.
 */
export function buildClearCookieHeader(): string {
  return `${COOKIE_NAME}=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax`;
}
