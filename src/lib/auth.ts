import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getJwtKey, verifyAuthToken } from "@/lib/security/jwt-edge";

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
  name: string | null;
  studioName: string | null;
  avatarUrl: string | null;
  logoUrl: string | null;
  handle: string | null;
  subscriptionTier: string;
  subscriptionStatus: string;
  storageUsedBytes: bigint;
  storageLimitBytes: bigint;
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

export async function signJwt(payload: JwtPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRES_IN)
    .sign(getJwtKey());
}

/** Проверка подписи/срока — общая с middleware (см. lib/security/jwt-edge.ts). */
export async function verifyJwt(token: string): Promise<JwtPayload | null> {
  return verifyAuthToken(token);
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
  const payload = await verifyJwt(token);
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
        avatarUrl: true,
        logoUrl: true,
        handle: true,
        subscriptionTier: true,
        subscriptionStatus: true,
        storageUsedBytes: true,
        storageLimitBytes: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  } catch {
    return null;
  }
}

import { cookies } from "next/headers";

/**
 * Version of getCurrentUser for Server Components using next/headers
 */
export async function getServerUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyJwt(token);
  if (!payload) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        studioName: true,
        avatarUrl: true,
        logoUrl: true,
        handle: true,
        subscriptionTier: true,
        subscriptionStatus: true,
        storageUsedBytes: true,
        storageLimitBytes: true,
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
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax${secure}`;
}
