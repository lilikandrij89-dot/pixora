import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";

// ─────────────────────────────────────────────────────────────────────────────
// Constants & Security Limits
// ─────────────────────────────────────────────────────────────────────────────

/** Максимальний розмір фото для завантаження в галерею (50 МБ) */
export const MAX_PHOTO_FILE_SIZE = 50 * 1024 * 1024;

/** Максимальний розмір аватара чи логотипу студії (10 МБ) */
export const MAX_BRAND_ASSET_SIZE = 10 * 1024 * 1024;

/** Максимальні піксельні габарити для запобігання Decompression Bomb (Pixel Flood) атак */
export const MAX_SAFE_IMAGE_DIMENSION = 12000;
export const MAX_SAFE_PIXEL_COUNT = 60_000_000; // ~60 мегапікселів

export type SupportedImageMime =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/gif"
  | "image/heic"
  | "image/tiff";

// ─────────────────────────────────────────────────────────────────────────────
// 1. Magic Numbers / File Signatures Validation
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Перевіряє реальну бінарну сигнатуру файлу (Magic Bytes) на початку буфера.
 * Запобігає завантаженню виконуваних скриптів (PHP, JS, Shell, HTML, EXE, ELF),
 * замаскованих під розширення .jpg/.png.
 */
export function validateImageMagicBytes(buffer: Buffer): {
  valid: boolean;
  detectedMime: SupportedImageMime | null;
  error?: string;
} {
  if (!buffer || buffer.length < 16) {
    return { valid: false, detectedMime: null, error: "Файл занадто малий або пошкоджений" };
  }

  // 1. Перевірка на небезпечні сигнатури виконуваного коду в заголовку
  const headerSlice = buffer.subarray(0, Math.min(buffer.length, 1024));
  const headerAscii = headerSlice.toString("ascii");
  const headerLower = headerAscii.toLowerCase();

  // Виявлення скриптів (PHP, JavaScript, Shell, HTML)
  if (
    headerLower.includes("<?php") ||
    headerLower.includes("<?=") ||
    headerLower.includes("<script") ||
    headerLower.includes("<!doctype html") ||
    headerLower.includes("<html")
  ) {
    return {
      valid: false,
      detectedMime: null,
      error: "Виявлено потенційно шкідливий скрипт у тілі файлу",
    };
  }

  // Виявлення бінарних виконуваних файлів
  // Windows PE (.exe / .dll): 0x4D, 0x5A ("MZ")
  if (buffer[0] === 0x4d && buffer[1] === 0x5a) {
    return { valid: false, detectedMime: null, error: "Виконувані файли (EXE/DLL) суворо заборонені" };
  }

  // Linux ELF: 0x7F, 0x45, 0x4C, 0x46 ("\x7FELF")
  if (buffer[0] === 0x7f && buffer[1] === 0x45 && buffer[2] === 0x4c && buffer[3] === 0x46) {
    return { valid: false, detectedMime: null, error: "Виконувані бінарні файли (ELF) суворо заборонені" };
  }

  // Shell script shebang: "#!"
  if (buffer[0] === 0x23 && buffer[1] === 0x21) {
    return { valid: false, detectedMime: null, error: "Скрипти оболонки (Shell) суворо заборонені" };
  }

  // ZIP / JAR архіви: 0x50, 0x4B, 0x03, 0x04 ("PK\x03\x04")
  if (buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04) {
    return { valid: false, detectedMime: null, error: "Архіви (ZIP/JAR) не є валідними зображеннями" };
  }

  // 2. Перевірка легітимних графічних сигнатур
  // JPEG / JPG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { valid: true, detectedMime: "image/jpeg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { valid: true, detectedMime: "image/png" };
  }

  // WebP: RIFF (bytes 0..3) ... WEBP (bytes 8..11)
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { valid: true, detectedMime: "image/webp" };
  }

  // GIF: GIF87a або GIF89a
  const gifHeader = buffer.toString("ascii", 0, 6);
  if (gifHeader === "GIF87a" || gifHeader === "GIF89a") {
    return { valid: true, detectedMime: "image/gif" };
  }

  // HEIC / AVIF: ftyp (bytes 4..8)
  if (buffer.toString("ascii", 4, 8) === "ftyp") {
    const brand = buffer.toString("ascii", 8, 12).toLowerCase().trim();
    if (["heic", "mif1", "msf1", "heix", "avif", "isom"].includes(brand)) {
      return { valid: true, detectedMime: "image/heic" };
    }
  }

  // TIFF: II*\0 (little-endian) або MM\0* (big-endian)
  if (
    (buffer[0] === 0x49 && buffer[1] === 0x49 && buffer[2] === 0x2a && buffer[3] === 0x00) ||
    (buffer[0] === 0x4d && buffer[1] === 0x4d && buffer[2] === 0x00 && buffer[3] === 0x2a)
  ) {
    return { valid: true, detectedMime: "image/tiff" };
  }

  return {
    valid: false,
    detectedMime: null,
    error: "Непідтримуваний або небезпечний формат файлу. Дозволено тільки JPEG, PNG, WebP, GIF, HEIC",
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Sharp Sanitization & Re-encoding (Deep Cleanup)
// ─────────────────────────────────────────────────────────────────────────────

export interface SanitizeOptions {
  maxWidth?: number;
  maxHeight?: number;
  format?: "webp" | "png" | "jpeg";
  quality?: number;
  preserveAlpha?: boolean;
}

/**
 * Примусово декодує та перекодовує зображення "з нуля" через Sharp.
 * Це повністю знищує будь-який прихований шкідливий код, поліглоти,
 * маліційні EXIF/IPTC/XMP теги або експлойти парсерів.
 */
export async function sanitizeAndReencodeImage(
  inputBuffer: Buffer,
  options: SanitizeOptions = {}
): Promise<{
  buffer: Buffer;
  format: "webp" | "png" | "jpeg";
  mimeType: string;
  width: number;
  height: number;
  size: number;
}> {
  // 1. Перевірка сигнатури
  const magicCheck = validateImageMagicBytes(inputBuffer);
  if (!magicCheck.valid) {
    throw new Error(magicCheck.error || "Невірний формат файлу");
  }

  // 2. Суворий парсинг через Sharp
  const image = sharp(inputBuffer, { failOn: "error" });
  const metadata = await image.metadata();

  if (!metadata.width || !metadata.height) {
    throw new Error("Неможливо отримати габарити зображення: файл пошкоджено");
  }

  // Захист від Decompression Bomb (Pixel Flood attack)
  if (
    metadata.width > MAX_SAFE_IMAGE_DIMENSION ||
    metadata.height > MAX_SAFE_IMAGE_DIMENSION ||
    metadata.width * metadata.height > MAX_SAFE_PIXEL_COUNT
  ) {
    throw new Error("Розміри зображення перевищують допустимі ліміти безпеки (максимум 12000px)");
  }

  // 3. Авто-орієнтація згідно EXIF перед очищенням метаданих
  let pipeline = image.rotate();

  // 4. Ресайз за потреби
  if (options.maxWidth || options.maxHeight) {
    pipeline = pipeline.resize({
      width: options.maxWidth,
      height: options.maxHeight,
      fit: "inside",
      withoutEnlargement: true,
    });
  }

  // 5. Вибір формату виводу
  // За замовчуванням WebP, або PNG якщо потрібна прозорість логотипу
  const targetFormat = options.format || (options.preserveAlpha && metadata.hasAlpha ? "png" : "webp");
  const quality = options.quality ?? (targetFormat === "png" ? 9 : 85);

  let outputBuffer: Buffer;
  let mimeType: string;

  // ВАЖЛИВО: ми НЕ викликаємо .withMetadata(), тому Sharp ПОВНІСТЮ видаляє
  // всі EXIF, IPTC, XMP метадані, коментарі та потенційні експлойти.
  if (targetFormat === "webp") {
    outputBuffer = await pipeline
      .webp({ quality: typeof quality === "number" ? quality : 85, effort: 4 })
      .toBuffer();
    mimeType = "image/webp";
  } else if (targetFormat === "png") {
    outputBuffer = await pipeline
      .png({ compressionLevel: 8, effort: 4 })
      .toBuffer();
    mimeType = "image/png";
  } else {
    outputBuffer = await pipeline
      .jpeg({ quality: typeof quality === "number" ? quality : 85, mozjpeg: true })
      .toBuffer();
    mimeType = "image/jpeg";
  }

  // Отримуємо фінальні габарити санітизованого зображення
  const sanitizedMeta = await sharp(outputBuffer).metadata();

  return {
    buffer: outputBuffer,
    format: targetFormat,
    mimeType,
    width: sanitizedMeta.width || metadata.width,
    height: sanitizedMeta.height || metadata.height,
    size: outputBuffer.length,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Storage Isolation & Path Traversal Prevention
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Генерує повністю безпечний та ізольований ключ у сховищі S3.
 * Жодні користувацькі назви файлів не використовуються в шляху S3,
 * що на 100% унеможливлює Path Traversal (../ / \ %00) атаки.
 */
export function generateSafeStorageKey(category: "avatar" | "logo" | "photo" | "preview" | "thumb", entityId: string, extension = "webp"): string {
  const safeId = uuidv4();
  const cleanExt = extension.replace(/[^a-z0-9]/gi, "").toLowerCase() || "webp";

  switch (category) {
    case "avatar":
      return `branding/${entityId}/avatar-${safeId}.${cleanExt}`;
    case "logo":
      return `branding/${entityId}/logo-${safeId}.${cleanExt}`;
    case "photo":
      return `galleries/${entityId}/masters/${safeId}.${cleanExt}`;
    case "preview":
      return `galleries/${entityId}/previews/${safeId}.${cleanExt}`;
    case "thumb":
      return `galleries/${entityId}/thumbs/${safeId}.${cleanExt}`;
    default:
      return `isolated/${entityId}/${safeId}.${cleanExt}`;
  }
}

/**
 * Очищує оригінальне ім'я файлу, залишене користувачем для відображення в UI.
 * Видаляє спецсимволи, null-байти та обмежує довжину.
 */
export function sanitizeClientFilename(name: string): string {
  if (!name || typeof name !== "string") return "unnamed-photo.jpg";

  // Видаляємо шляхи (path traversal)
  const basename = name.split(/[\\/]/).pop() || "photo.jpg";

  // Залишаємо тільки безпечні символи
  const cleaned = basename
    .replace(/[\x00-\x1f\x80-\x9f]/g, "") // управляючі символи
    .replace(/[^\w\sа-яіїєґА-ЯІЇЄҐ.\-_]/gi, "-")
    .replace(/\s+/g, " ")
    .trim();

  // Обмежуємо довжину до 120 символів
  return cleaned.slice(0, 120) || "photo.jpg";
}
