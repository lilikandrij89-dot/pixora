import sharp from "sharp";

export interface WatermarkOptions {
  text: string;
  opacity?: number; // 0..100
  position?: "CENTER" | "BOTTOM_RIGHT" | "REPEAT";
}

export async function applyWatermark(
  imageBuffer: Buffer,
  options: WatermarkOptions
): Promise<Buffer> {
  const metadata = await sharp(imageBuffer).metadata();
  const width = metadata.width || 1200;
  const height = metadata.height || 800;
  const opacity = Math.min(Math.max((options.opacity ?? 35) / 100, 0.05), 1);
  const fontSize = Math.max(Math.round(width * 0.04), 24);

  let svgOverlay = "";

  if (options.position === "REPEAT") {
    // Сетка по диагонали по всему кадру
    svgOverlay = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="wm-pattern" width="${fontSize * 8}" height="${fontSize * 6}" patternTransform="rotate(-30 0 0)" patternUnits="userSpaceOnUse">
            <text x="10" y="30" font-family="sans-serif" font-size="${fontSize}" font-weight="bold" fill="white" fill-opacity="${opacity}" stroke="black" stroke-opacity="${opacity * 0.5}" stroke-width="1">${options.text}</text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#wm-pattern)" />
      </svg>
    `;
  } else if (options.position === "BOTTOM_RIGHT") {
    // В правом нижнем углу
    svgOverlay = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <text x="${width - 30}" y="${height - 30}" text-anchor="end" font-family="sans-serif" font-size="${fontSize}" font-weight="bold" fill="white" fill-opacity="${opacity}" stroke="black" stroke-opacity="${opacity * 0.5}" stroke-width="1">${options.text}</text>
      </svg>
    `;
  } else {
    // По центру с небольшим наклоном
    svgOverlay = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="${fontSize * 1.4}" font-weight="bold" fill="white" fill-opacity="${opacity}" stroke="black" stroke-opacity="${opacity * 0.5}" stroke-width="1.5" transform="rotate(-25 ${width / 2} ${height / 2})">${options.text}</text>
      </svg>
    `;
  }

  return sharp(imageBuffer)
    .composite([{ input: Buffer.from(svgOverlay), blend: "over" }])
    .webp({ quality: 80 }) // Keep using webp to be compatible with other modules that might expect webp
    .toBuffer();
}
