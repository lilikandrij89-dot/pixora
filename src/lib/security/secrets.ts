import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";

/**
 * Хеширование секретов перед записью в БД. Только Node-runtime (не Edge).
 *
 * Два разных класса секретов — два разных подхода:
 *
 * 1. Низкоэнтропийные, придуманные человеком (пароли, PIN-коды галерей)
 *    → bcrypt (медленный, с солью): `hashPassword` / `verifyPassword`.
 *
 * 2. Высокоэнтропийные, сгенерированные машиной (API-ключи, токены; 256 бит)
 *    → HMAC-SHA256 с серверным pepper: `hashApiKey` / `verifyApiKey`.
 *    Брутфорс 256-битного ключа невозможен, поэтому медленный KDF здесь не нужен,
 *    а вот быстрая детерминированная функция позволяет искать ключ в БД по индексу
 *    (`WHERE key_hash = $1`) — с bcrypt это невозможно. Pepper хранится в env, а не в БД:
 *    утечка дампа БД без pepper не позволяет даже проверять догадки.
 */

const BCRYPT_ROUNDS = 12;
const API_KEY_PREFIX = "pxk";

// ── Класс 1: пароли / PIN ────────────────────────────────────────────────────

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// ── Класс 2: API-ключи ───────────────────────────────────────────────────────

function getPepper(): string {
  const pepper = process.env.API_KEY_PEPPER;
  if (!pepper || pepper.length < 32) {
    throw new Error("API_KEY_PEPPER не задан или короче 32 символов");
  }
  return pepper;
}

export interface GeneratedApiKey {
  /** Показывается пользователю ОДИН раз и нигде не сохраняется */
  plaintext: string;
  /** Это и только это пишется в БД (уникальный индекс) */
  hash: string;
  /** Безопасный для показа префикс, чтобы пользователь опознавал ключ в списке */
  displayPrefix: string;
}

/** Формат: pxk_<8 hex id>_<43 символа base64url = 256 бит>. */
export function generateApiKey(): GeneratedApiKey {
  const id = randomBytes(4).toString("hex");
  const secret = randomBytes(32).toString("base64url");
  const plaintext = `${API_KEY_PREFIX}_${id}_${secret}`;
  return { plaintext, hash: hashApiKey(plaintext), displayPrefix: `${API_KEY_PREFIX}_${id}` };
}

export function hashApiKey(plaintext: string): string {
  return createHmac("sha256", getPepper()).update(plaintext).digest("hex");
}

/** Дешёвая проверка формата до обращения к БД — отсекает мусор. */
export function looksLikeApiKey(value: string): boolean {
  return /^pxk_[0-9a-f]{8}_[A-Za-z0-9_-]{43}$/.test(value);
}

/** Сравнение хешей за постоянное время (защита от timing-атак). */
export function verifyApiKey(presentedPlaintext: string, storedHash: string): boolean {
  if (!looksLikeApiKey(presentedPlaintext)) return false;
  const a = Buffer.from(hashApiKey(presentedPlaintext), "hex");
  const b = Buffer.from(storedHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
