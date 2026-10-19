import { jwtVerify } from "jose";

/**
 * Единая точка проверки JWT, пригодная для Edge (только jose, без prisma/bcrypt).
 * Используется и в middleware, и в lib/auth.ts — чтобы логика не расходилась.
 *
 * Никаких fallback-секретов: если JWT_SECRET не задан или короткий — проверка
 * не проходит (fail closed), а не «работает с публично известным ключом».
 */
export function getJwtKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET не задан или короче 32 символов");
  }
  return new TextEncoder().encode(secret);
}

export interface VerifiedClaims {
  userId: string;
  email: string;
}

/** Проверяет подпись и срок действия. Алгоритм жёстко зафиксирован (защита от alg-confusion). */
export async function verifyAuthToken(token: string): Promise<VerifiedClaims | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtKey(), { algorithms: ["HS256"] });
    if (typeof payload.userId !== "string" || typeof payload.email !== "string") return null;
    return { userId: payload.userId, email: payload.email };
  } catch {
    return null;
  }
}
