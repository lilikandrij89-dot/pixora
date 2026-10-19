import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { handleApiError, ApiError } from "@/lib/api-error";
import { uploadBufferToS3, getPublicUrl } from "@/lib/s3";
import { processAndSavePreview, processAndSaveThumbnail } from "@/lib/image-processing";
import { assertStorageQuota, incrementStorageUsage } from "@/lib/storage-quota";
import { v4 as uuidv4 } from "uuid";
import {
  validateImageMagicBytes,
  generateSafeStorageKey,
  sanitizeClientFilename,
  MAX_PHOTO_FILE_SIZE,
} from "@/lib/security/image-sanitizer";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: galleryId } = await params;
    const user = await getCurrentUser(req);
    if (!user) throw ApiError.unauthorized();

    // Verify gallery owner
    const gallery = await prisma.gallery.findUnique({
      where: { id: galleryId },
      select: { title: true, userId: true, watermarkEnabled: true, watermarkText: true, watermarkOpacity: true, watermarkPosition: true }
    });
    if (!gallery || gallery.userId !== user.id) throw ApiError.notFound("Галерея не знайдена");

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const sectionId = formData.get("sectionId") as string | null;

    if (!file) {
      throw ApiError.badRequest("Файл не знайдено");
    }

    const fileSize = file.size;
    if (fileSize > MAX_PHOTO_FILE_SIZE) {
      throw ApiError.badRequest("Розмір файлу перевищує ліміт 50 МБ");
    }

    const originalName = sanitizeClientFilename(file.name);
    const photoId = uuidv4();

    // Check quota (throws ApiError with 403 if exceeded)
    await assertStorageQuota(user.id, fileSize);

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 1. Validate magic bytes
    const magicCheck = validateImageMagicBytes(buffer);
    if (!magicCheck.valid) {
      throw ApiError.badRequest(magicCheck.error || "Файл не є валідним зображенням або містить небезпечний код");
    }

    const ext = file.name.split(".").pop() || "jpg";
    const masterKey = generateSafeStorageKey("photo", galleryId, ext);

    // 2. Upload original to S3
    await uploadBufferToS3(buffer, masterKey, magicCheck.detectedMime || file.type || "image/jpeg");

    // 2. Generate previews
    let watermarkOptions: { text: string; opacity?: number; position?: "CENTER" | "BOTTOM_RIGHT" | "REPEAT" } | undefined = undefined;
    if (user.subscriptionTier === "FREE") {
      // На тарифі «Старт» системний водяний знак Pixora накладається завжди
      watermarkOptions = {
        text: "PIXORA",
        opacity: 35,
        position: "CENTER",
      };
    } else if (gallery.watermarkEnabled) {
      watermarkOptions = {
        text: gallery.watermarkText || gallery.title || "PIXORA",
        opacity: gallery.watermarkOpacity ?? 35,
        position: (gallery.watermarkPosition as "CENTER" | "BOTTOM_RIGHT" | "REPEAT") || "CENTER",
      };
    }

    const [previewRes, thumbRes] = await Promise.all([
      processAndSavePreview(buffer, galleryId, photoId, watermarkOptions),
      processAndSaveThumbnail(buffer, galleryId, photoId),
    ]);

    // 3. Save to Prisma
    const photo = await prisma.photo.create({
      data: {
        id: photoId,
        galleryId,
        sectionId: sectionId || null,
        originalName,
        masterKey,
        previewKey: previewRes.previewKey,
        thumbKey: thumbRes.thumbKey,
        fileSize,
        width: previewRes.width,
        height: previewRes.height,
      },
    });

    // 4. Update usage
    await incrementStorageUsage(user.id, fileSize);

    return NextResponse.json({
      ...photo,
      previewUrl: getPublicUrl(previewRes.previewKey),
      thumbUrl: getPublicUrl(thumbRes.thumbKey),
    }, { status: 201 });

  } catch (error) {
    return handleApiError(error);
  }
}
