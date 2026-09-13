import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { v4 as uuid } from "uuid";
import { requireGalleryOwner } from "@/lib/guards";
import { getPresignedUploadUrl } from "@/lib/s3";
import { assertStorageQuota, canUploadFile } from "@/lib/storage-quota";
import { handleApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// Validation Schema
// ─────────────────────────────────────────────────────────────────────────────

const uploadUrlSchema = z.object({
  filename: z.string().min(1, "Имя файла обязательно"),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "image/heic"], {
    errorMap: () => ({
      message: "Допустимые типы: image/jpeg, image/png, image/webp, image/heic",
    }),
  }),
  fileSize: z
    .number({ required_error: "Размер файла обязателен" })
    .positive("Размер файла должен быть положительным")
    .max(100 * 1024 * 1024, "Максимальный размер файла — 100 МБ"),
});

// ─────────────────────────────────────────────────────────────────────────────
// Route Handler
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/admin/galleries/[id]/photos/upload-url
 *
 * Генерирует presigned S3 URL для прямой загрузки фото клиентом (браузером).
 * Сервер не принимает бинарные данные — файл заливается напрямую в бакет.
 *
 * Flow:
 *  Browser → POST this endpoint → получает uploadUrl + photoId + masterKey
 *  Browser → PUT uploadUrl (прямо в S3/R2) → файл загружен
 *  Browser → POST /process → сервер берёт файл из S3, генерирует превью, пишет в БД
 *
 * Квота: проверяется ДО выдачи presigned URL — если места нет, клиент
 * не тратит трафик на загрузку файла, который невозможно будет принять.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id: galleryId } = await params;

    // 1. Аутентификация + проверка владения галереей
    const { user, gallery } = await requireGalleryOwner(request, galleryId);

    // 2. Валидация тела запроса
    const body: unknown = await request.json();
    const { filename, mimeType, fileSize } = uploadUrlSchema.parse(body);

    // 3. Проверка квоты хранилища ДО генерации URL
    //    Бросает ApiError(402) если места недостаточно
    const hasSpace = await canUploadFile(user.id, fileSize);
    if (!hasSpace) {
      return NextResponse.json(
        { error: 'QUOTA_EXCEEDED', message: 'Ліміт сховища вичерпано. Оновіть тариф, щоб завантажити решту фото.' },
        { status: 413 }
      );
    }

    // 4. Санитизация имени файла — оставляем только безопасные символы
    const sanitizedFilename = sanitizeFilename(filename);

    // 5. Генерация уникального ID и S3-ключа
    const photoId = uuid();
    const masterKey = `galleries/${gallery.id}/masters/${photoId}-${sanitizedFilename}`;

    // 6. Presigned PUT URL (действителен 1 час)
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
