import { PrismaClient } from "@prisma/client";
import sharp from "sharp";
import { randomUUID } from "crypto";
import { uploadBufferToS3 } from "../src/lib/s3";
import { processAndSavePreview, processAndSaveThumbnail } from "../src/lib/image-processing";

const prisma = new PrismaClient();

const TEXTS = ["Wedding Ceremony", "Cocktail Hour", "Sunset Walk", "Party Dance"];
const COLORS = ["#f43f5e", "#8b5cf6", "#0ea5e9", "#10b981", "#f59e0b", "#6366f1", "#ec4899", "#14b8a6"];

async function generateTestImage(text: string, color: string, width: number, height: number): Promise<Buffer> {
  const svgText = `
    <svg width="${width}" height="${height}">
      <rect width="100%" height="100%" fill="${color}" />
      <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="72" font-weight="bold" fill="white" text-anchor="middle" dominant-baseline="middle">
        ${text}
      </text>
      <text x="50%" y="60%" font-family="Arial, sans-serif" font-size="32" fill="rgba(255,255,255,0.7)" text-anchor="middle" dominant-baseline="middle">
        ${width}x${height}
      </text>
    </svg>
  `;
  return sharp(Buffer.from(svgText)).jpeg({ quality: 90 }).toBuffer();
}

async function main() {
  try {
    const targetGalleryId = "3f1d5416-d8a7-4861-b397-24b7345b1ddd";
    let gallery = await prisma.gallery.findUnique({
      where: { id: targetGalleryId },
      include: { user: true },
    });

    if (!gallery) {
      console.log(`Галерея ${targetGalleryId} не найдена. Ищем первую активную галерею...`);
      gallery = await prisma.gallery.findFirst({
        where: { status: "ACTIVE" },
        include: { user: true },
      });
    }

    if (!gallery) {
      console.error("Нет доступных галерей для сидинга. Создайте галерею сначала.");
      process.exit(1);
    }

    console.log(`Используем галерею: ${gallery.title} (ID: ${gallery.id})`);

    const watermarkOptions = gallery.watermarkEnabled
      ? {
          text: gallery.watermarkText || gallery.user.studioName || gallery.user.name || "Pixora Proof",
          opacity: gallery.watermarkOpacity,
          position: gallery.watermarkPosition as "CENTER" | "BOTTOM_RIGHT" | "REPEAT",
        }
      : undefined;

    const numPhotos = 10;
    const records = [];

    for (let i = 0; i < numPhotos; i++) {
      const photoId = randomUUID();
      const isLandscape = i % 2 === 0;
      const width = isLandscape ? 1600 : 1060;
      const height = isLandscape ? 1060 : 1600;
      const text = TEXTS[i % TEXTS.length];
      const color = COLORS[i % COLORS.length];
      const originalName = `DSC_${String(1000 + i).padStart(4, "0")}.JPG`;

      console.log(`[${i + 1}/${numPhotos}] Генерация ${originalName} (${width}x${height})...`);

      // 1. Создаем мастер-файл (в памяти)
      const masterBuffer = await generateTestImage(text, color, width, height);
      const fileSize = masterBuffer.byteLength;
      const masterKey = `galleries/${gallery.id}/masters/${photoId}.jpg`;

      // 2. Загружаем мастер-файл в S3
      console.log(`    -> Загрузка оригинала в S3 (${Math.round(fileSize / 1024)} KB)`);
      await uploadBufferToS3(masterBuffer, masterKey, "image/jpeg");

      // 3. Создаем превью с watermark (через пайплайн)
      console.log(`    -> Генерация и загрузка превью WebP`);
      const { previewKey } = await processAndSavePreview(masterBuffer, gallery.id, photoId, watermarkOptions);

      // 4. Создаем миниатюру
      console.log(`    -> Генерация и загрузка миниатюры WebP (400px)`);
      const { thumbKey } = await processAndSaveThumbnail(masterBuffer, gallery.id, photoId, 400);

      records.push({
        id: photoId,
        galleryId: gallery.id,
        originalName,
        fileSize,
        mimeType: "image/jpeg",
        width,
        height,
        masterKey,
        previewKey,
        thumbKey,
        sortOrder: i * 10,
      });
    }

    console.log("Сохранение записей в базу данных...");
    await prisma.photo.createMany({
      data: records,
    });

    // Обновляем статистику хранилища пользователя
    const totalNewBytes = records.reduce((sum, r) => sum + r.fileSize, 0);
    await prisma.user.update({
      where: { id: gallery.userId },
      data: {
        storageUsedBytes: {
          increment: totalNewBytes,
        },
      },
    });

    console.log("Успешно завершено! Сидер отработал.");
  } catch (error) {
    console.error("Ошибка во время выполнения сидера:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
