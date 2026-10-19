import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { v4 as uuid } from "uuid";
import { requireGalleryOwner } from "@/lib/guards";
import { getPresignedUploadUrl } from "@/lib/s3";
import { assertStorageQuota, canUploadFile } from "@/lib/storage-quota";
import { handleApiError } from "@/lib/api-error";
import { MAX_PHOTO_FILE_SIZE, generateSafeStorageKey } from "@/lib/security/image-sanitizer";

// ─────────────────────────────────────────────────────────────────────────────
// Validation Schema
// ─────────────────────────────────────────────────────────────────────────────

const uploadUrlSchema = z.object({
  filename: z.string().min(1, "Ім'я файлу обов'язкове"),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "image/heic"], {
    errorMap: () => ({
      message: "Допустимі типи: image/jpeg, image/png, image/webp, image/heic",
    }),
  }),
  fileSize: z
    .number({ required_error: "Розмір файлу обов'язковий" })
    .positive("Розмір файлу має бути додатнім")
    .max(MAX_PHOTO_FILE_SIZE, "Максимальний дозволений розмір одного файлу — 50 МБ"),
});

// ─────────────────────────────────────────────────────────────────────────────
// Route Handler
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id: galleryId } = await params;

    // 1. Аутентифікація + перевірка володіння галереєю
    const { user, gallery } = await requireGalleryOwner(request, galleryId);

    // 2. Валідація тіла запиту
    const body: unknown = await request.json();
    const { filename, mimeType, fileSize } = uploadUrlSchema.parse(body);

    // 3. Перевірка квоти сховища ДО генерації URL
    const hasSpace = await canUploadFile(user.id, fileSize);
    if (!hasSpace) {
      return NextResponse.json(
        { error: 'QUOTA_EXCEEDED', message: 'Ліміт сховища вичерпано. Оновіть тариф, щоб завантажити решту фото.' },
        { status: 413 }
      );
    }

    // 4. Безпечна генерація S3-ключа без збереження користувацьких шляхів (ізоляція від Path Traversal)
    const photoId = uuid();
    const ext = filename.split(".").pop() || "jpg";
    const masterKey = generateSafeStorageKey("photo", gallery.id, ext);

    // 5. Presigned PUT URL (дійсний 1 годину)
    const uploadUrl = await getPresignedUploadUrl(masterKey, mimeType);

    return NextResponse.json(
      {
        photoId,
        masterKey,
        uploadUrl,
        // Возвращаем fileSize обратно для клиентской валидации перед PUT
        fileSize,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Удаляет потенциально опасные символы из имени файла.
 * Оставляет: буквы, цифры, дефисы, подчёркивания, точки, пробелы → заменяет на дефис.
 * Ограничивает длину 200 символами для предотвращения path-length атак.
 */
function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9а-яёА-ЯЁ.\-_\s]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 200)
    .toLowerCase();
}
