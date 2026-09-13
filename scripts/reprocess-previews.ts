import { PrismaClient } from "@prisma/client";
import { s3Client } from "../src/lib/s3";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { processAndSavePreview } from "../src/lib/image-processing";
import { Readable } from "stream";

const prisma = new PrismaClient();

async function streamToBuffer(stream: Readable): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

async function main() {
  if (!s3Client) {
    console.error("S3 client is not configured");
    return;
  }
  
  const bucket = process.env.S3_BUCKET_NAME;
  if (!bucket) {
    console.error("S3_BUCKET_NAME is not set");
    return;
  }

  const galleryId = process.argv[2];
  
  if (!galleryId) {
    console.error("Usage: npx tsx scripts/reprocess-previews.ts <gallery-id>");
    return;
  }

  const gallery = await prisma.gallery.findUnique({
    where: { id: galleryId },
    include: {
      photos: true,
      user: true,
    }
  });

  if (!gallery) {
    console.error("Gallery not found");
    return;
  }

  console.log(`Processing gallery: ${gallery.title} (${gallery.photos.length} photos)`);
  
  const watermarkOptions = gallery.watermarkEnabled ? {
    text: gallery.watermarkText || gallery.user.studioName || gallery.user.name || "Pixora",
    opacity: gallery.watermarkOpacity,
    position: gallery.watermarkPosition as "CENTER" | "BOTTOM_RIGHT" | "REPEAT"
  } : undefined;

  let successCount = 0;
  let errorCount = 0;

  for (const photo of gallery.photos) {
    try {
      console.log(`Fetching master photo: ${photo.originalName} (${photo.id})`);
      const getCommand = new GetObjectCommand({
        Bucket: bucket,
        Key: photo.masterKey,
      });
      const response = await s3Client.send(getCommand);
      
      if (!response.Body) {
        throw new Error("Empty response body from S3");
      }

      const masterBuffer = await streamToBuffer(response.Body as Readable);
      
      console.log(`Processing preview for: ${photo.originalName}`);
      const result = await processAndSavePreview(masterBuffer, gallery.id, photo.id, watermarkOptions);
      
      await prisma.photo.update({
        where: { id: photo.id },
        data: {
          previewKey: result.previewKey,
          width: result.width,
          height: result.height,
        }
      });
      console.log(`Successfully updated: ${photo.originalName}`);
      successCount++;
    } catch (err) {
      console.error(`Error processing photo ${photo.id}:`, err);
      errorCount++;
    }
  }

  console.log(`Done. Success: ${successCount}, Errors: ${errorCount}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
