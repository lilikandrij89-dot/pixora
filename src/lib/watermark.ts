// ─────────────────────────────────────────────────────────────────────────────
// SVG Watermark Generator
// ─────────────────────────────────────────────────────────────────────────────

import sharp from "sharp";

interface WatermarkSvgOptions {
  /** Ширина целевого изображения в пикселях */
  width: number;
  /** Высота целевого изображения в пикселях */
  height: number;
  /** Текст водяного знака */
  text: string;
}

/**
 * Экранирует спецсимволы XML/SVG в тексте.
 * Без этого `&`, `<`, `>` сломают SVG-разметку.
 */
function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Генерирует SVG-оверлей с диагональной повторяющейся сеткой водяных знаков.
 *
 * Дизайн-решения:
 *  - `fill-opacity="0.35"` — полупрозрачный белый: виден на тёмных фонах
 *  - `stroke-opacity="0.3"` — тёмная обводка: читается на светлых фонах
 *  - `rotate(-30)` — диагональ делает вотермарк сложнее клонировать/вырезать
 *  - Размер сетки масштабируется под фото (крупные фото → крупный текст)
 */
export function createWatermarkSvg({ width, height, text }: WatermarkSvgOptions): Buffer {
  const safeText = escapeXml(text);

  // Адаптивный размер: 1/3 от меньшей стороны, минимум 200px
  const cellSize = Math.max(200, Math.floor(Math.min(width, height) / 3));

  // Размер шрифта пропорционален ячейке сетки
  const fontSize = Math.round(cellSize * 0.13);

  // Отступ текста внутри ячейки (по центру)
  const textX = cellSize / 2;
  const textY = cellSize / 2;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
     width="${width}" height="${height}"
     viewBox="0 0 ${width} ${height}">
  <defs>
    <pattern
      id="wm"
      x="0" y="0"
      width="${cellSize}" height="${cellSize}"
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(-30)">
      <text
        x="${textX}"
        y="${textY}"
        text-anchor="middle"
        dominant-baseline="middle"
        font-family="Arial, Helvetica, sans-serif"
        font-size="${fontSize}"
        font-weight="bold"
        letter-spacing="2"
        fill="white"
        fill-opacity="0.35"
        stroke="black"
        stroke-width="0.75"
        stroke-opacity="0.3"
        paint-order="stroke fill">${safeText}</text>
    </pattern>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#wm)"/>
</svg>`;

  return Buffer.from(svg, "utf-8");
}

// ─────────────────────────────────────────────────────────────────────────────
// Watermark Compositor
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Накладывает SVG-водяной знак поверх изображения через Sharp composite.
 *
 * @param imageBuffer - WebP/JPEG/PNG буфер превью (уже ресайзнутый)
 * @param width       - Ширина изображения в пикселях (для генерации SVG нужного размера)
 * @param height      - Высота изображения в пикселях
 * @param text        - Текст водяного знака (студия / название галереи / дефолт)
 * @returns WebP-буфер с наложенным водяным знаком
 */
export async function applyWatermark(
  imageBuffer: Buffer,
  width: number,
  height: number,
  text = "PROOF \u2022 DO NOT COPY"
): Promise<Buffer> {
  const svgBuffer = createWatermarkSvg({ width, height, text });

  return sharp(imageBuffer)
    .composite([
      {
        input: svgBuffer,
        blend: "over",
      },
    ])
    .webp({ quality: 80 })
    .toBuffer();
}
