import sharp from "sharp";
import { uploadBufferToS3 } from "@/lib/s3";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

/** Максимальный размер стороны превью в пикселях */
const PREVIEW_MAX_DIMENSION = 2048;

/** Качество WebP без водяного знака (0-100) */
const WEBP_QUALITY = 82;

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface ProcessPreviewResult {
  previewKey: string;
  /** Оригинальная ширина исходника (не превью) */
  width: number;
  /** Оригинальная высота исходника (не превью) */
  height: number;
  /** Фактическая ширина загруженного превью (после ресайза) */
  previewWidth: number;
  /** Фактическая высота загруженного превью (после ресайза) */
  previewHeight: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Core Processing Function
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Обрабатывает исходное изображение и сохраняет WebP-превью в S3/R2.
 *
 * Шаги:
 *  1. Читает buffer через Sharp и извлекает метаданные оригинала.
 *  2. Ресайзит до PREVIEW_MAX_DIMENSION px (длинная сторона), без увеличения.
 *  3. Получает точные размеры превью после ресайза.
 *  4. Если передан `watermarkText` — накладывает SVG-водяной знак через composite.
 *  5. Конвертирует в WebP и загружает в S3.
 *  6. Возвращает ключ превью, оригинальные и фактические (превью) размеры.
 *
 * @param masterBuffer  - Buffer с байтами исходного файла (JPEG / PNG / HEIC / WebP)
 * @param galleryId     - UUID галереи (для структуры ключей в S3)
 * @param photoId       - UUID фото (для уникального ключа превью)
 * @param watermarkOptions - Конфигурация водяного знака; если не задана — превью без вотермарка
 */
export async function processAndSavePreview(
  masterBuffer: Buffer,
  galleryId: string,
  photoId: string,
  watermarkOptions?: { text: string; opacity?: number; position?: "CENTER" | "BOTTOM_RIGHT" | "REPEAT" }
): Promise<ProcessPreviewResult> {
  const image = sharp(masterBuffer, {
    // Не выбрасываем ошибку на некритичные проблемы формата
    failOn: "none",
  });

  // 1. Оригинальные размеры до ресайза (EXIF ориентация ещё не применена,
  //    поэтому читаем width/height из metadata — они могут быть «перевёрнуты»,
  //    но для хранения в БД это приемлемо; отображение корректируется rotate())
  const metadata = await image.metadata();
  const originalWidth = metadata.width ?? 0;
  const originalHeight = metadata.height ?? 0;

  // 2. Ресайз → промежуточный PNG (lossless, точные пиксели для composite)
  //    PNG выбран специально: WebP → composite → WebP добавляет артефакты сжатия
  const resizedBuffer = await image
    .rotate()           // Авто-ротация по EXIF до resize — критично для портретных фото
    .resize({
      width: PREVIEW_MAX_DIMENSION,
      height: PREVIEW_MAX_DIMENSION,
      fit: "inside",            // Вписываем, не кропаем
      withoutEnlargement: true, // Маленькие фото не растягиваем
    })
    .png()              // Промежуточный lossless формат
    .toBuffer();

  // 3. Точные размеры превью после ресайза (нужны для SVG водяного знака)
  const resizedMeta = await sharp(resizedBuffer).metadata();
  const previewWidth = resizedMeta.width ?? originalWidth;
  const previewHeight = resizedMeta.height ?? originalHeight;

  // 4. Водяной знак (опционально) + финальная конвертация в WebP
  let finalBuffer: Buffer;

  if (watermarkOptions) {
    // Ленивый импорт — модуль грузится только когда реально нужен
    const { applyWatermark } = await import("@/lib/watermark");
    finalBuffer = await applyWatermark(
      resizedBuffer,
      watermarkOptions
    );
  } else {
    finalBuffer = await sharp(resizedBuffer)
      .webp({ quality: WEBP_QUALITY })
      .toBuffer();
  }

  // 5. Загрузка превью в S3
  const previewKey = `galleries/${galleryId}/previews/${photoId}.webp`;
  await uploadBufferToS3(finalBuffer, previewKey, "image/webp");

  // Если EXIF содержит поворот на 90 или 270 градусов, меняем местами ширину и высоту
  const isRotated = metadata.orientation && [5, 6, 7, 8].includes(metadata.orientation);
  const effectiveWidth = isRotated ? originalHeight : originalWidth;
  const effectiveHeight = isRotated ? originalWidth : originalHeight;

  return {
    previewKey,
    width: effectiveWidth,
    height: effectiveHeight,
    previewWidth,
    previewHeight,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Thumbnail (optional future use)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Генерирует квадратную миниатюру (crop по центру) и загружает в S3.
 * Используется опционально — для сеток галерей с фиксированным размером ячейки.
 *
 * @param masterBuffer - Buffer исходного изображения
 * @param galleryId    - UUID галереи
 * @param photoId      - UUID фото
 * @param size         - Размер квадратной миниатюры (по умолчанию 400px)
 */
export async function processAndSaveThumbnail(
  masterBuffer: Buffer,
  galleryId: string,
  photoId: string,
  size = 400
): Promise<{ thumbKey: string }> {
  const thumbBuffer = await sharp(masterBuffer, { failOn: "none" })
    .rotate()
    .resize({
      width: size,
      height: size,
      fit: "cover",    // Обрезаем по центру для квадратной миниатюры
      position: "attention", // Smart crop — выбирает наиболее интересную область
    })
    .webp({ quality: 75 })
    .toBuffer();

  const thumbKey = `galleries/${galleryId}/thumbs/${photoId}.webp`;
  await uploadBufferToS3(thumbBuffer, thumbKey, "image/webp");

  return { thumbKey };
}
