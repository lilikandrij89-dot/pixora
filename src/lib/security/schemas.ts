import { z } from "zod";

/**
 * Переиспользуемые «параноидальные» примитивы Zod.
 *
 * Защита от инъекций строится на ТИПАХ: если поле объявлено как z.string(), то
 * NoSQL-оператор `{ "$ne": null }` или Prisma-фильтр `{ contains: "" }` провалят валидацию
 * ещё до обращения к БД. Прямых SQL-запросов с конкатенацией строк в проекте нет —
 * Prisma параметризует все значения; $queryRawUnsafe / $executeRawUnsafe использовать нельзя.
 */

/** Однострочный текст: без управляющих символов и NUL (Postgres отвергает \u0000 → 500). */
export const singleLine = (max: number, min = 1) =>
  z
    .string()
    .trim()
    .min(min)
    .max(max)
    .regex(/^[^\u0000-\u001F\u007F]*$/, "control characters are not allowed");

export const uuid = z.string().uuid();

/** Публичный токен доступа к галерее (nanoid) */
export const accessToken = z.string().regex(/^[A-Za-z0-9_-]{10,64}$/);

export const pagination = {
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).max(100_000).default(0),
};
