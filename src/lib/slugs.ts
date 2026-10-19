/**
 * Утиліти для роботи з персональними нікнеймами фотографів (handle) та slug галерей
 */

export const RESERVED_HANDLES = new Set([
  "admin",
  "api",
  "login",
  "register",
  "terms",
  "privacy",
  "refund",
  "cookies",
  "docs",
  "g",
  "auth",
  "billing",
  "settings",
  "profile",
  "dashboard",
  "checkout",
  "portal",
  "webhook",
  "webhooks",
  "favicon",
  "robots",
  "sitemap",
  "support",
  "help",
  "about",
  "pricing",
  "blog",
  "app",
  "home",
  "contact",
  "status",
  "public",
  "static",
  "_next",
]);

const CYRILLIC_TO_LATIN_MAP: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ye", ж: "zh",
  з: "z", и: "y", і: "i", ї: "yi", й: "y", к: "k", л: "l", м: "m", н: "n",
  о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts",
  ч: "ch", ш: "sh", щ: "shch", ь: "", ю: "yu", я: "ya",
  ы: "y", э: "e", ъ: "",
};

/**
 * Транслітерація тексту (включаючи українську та кирилицю) в URL-friendly slug
 */
export function slugify(text: string): string {
  if (!text) return "";

  const lower = text.toLowerCase().trim();
  let result = "";

  for (let i = 0; i < lower.length; i++) {
    const char = lower[i];
    if (CYRILLIC_TO_LATIN_MAP[char] !== undefined) {
      result += CYRILLIC_TO_LATIN_MAP[char];
    } else {
      result += char;
    }
  }

  return result
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

/**
 * Валідація нікнейму фотографа (handle)
 */
export function validateHandle(handle: string): { valid: boolean; error?: string } {
  if (!handle || typeof handle !== "string") {
    return { valid: false, error: "Нікнейм не може бути порожнім" };
  }

  const clean = handle.toLowerCase().trim();

  if (clean.length < 3) {
    return { valid: false, error: "Нікнейм має містити щонайменше 3 символи" };
  }

  if (clean.length > 30) {
    return { valid: false, error: "Нікнейм не повинен перевищувати 30 символів" };
  }

  if (!/^[a-z0-9][a-z0-9_-]*[a-z0-9]$/.test(clean)) {
    return {
      valid: false,
      error: "Нікнейм може містити лише латинські літери, цифри, дефіс та підкреслення (без спецсимволів на початку чи в кінці)",
    };
  }

  if (RESERVED_HANDLES.has(clean)) {
    return { valid: false, error: "Цей нікнейм зарезервовано системою Pixora" };
  }

  return { valid: true };
}

/**
 * Валідація slug конкретної галереї
 */
export function validateGallerySlug(slug: string): { valid: boolean; error?: string } {
  if (!slug || typeof slug !== "string") {
    return { valid: false, error: "URL-адреса галереї не може бути порожньою" };
  }

  const clean = slug.toLowerCase().trim();

  if (clean.length < 2) {
    return { valid: false, error: "Адреса має містити щонайменше 2 символи" };
  }

  if (clean.length > 80) {
    return { valid: false, error: "Адреса не повинна перевищувати 80 символів" };
  }

  if (!/^[a-z0-9][a-z0-9_-]*[a-z0-9]$/.test(clean)) {
    return {
      valid: false,
      error: "Адреса може містити лише латинські літери, цифри, дефіс та підкреслення",
    };
  }

  return { valid: true };
}
