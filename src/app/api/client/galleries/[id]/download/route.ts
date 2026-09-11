import { NextRequest } from "next/server";
import { PassThrough, Readable } from "node:stream";
import { prisma } from "@/lib/prisma";
import { verifyDownloadToken } from "@/lib/download-token";
import { getS3ObjectNodeStream } from "@/lib/s3";
import { handleApiError, ApiError } from "@/lib/api-error";
import type { Archiver } from "archiver";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Утилита для безопасной инициализации архиватора (Webpack ESM-обёртка)
async function createZipArchive(options = { zlib: { level: 0 } }): Promise<Archiver> {
  const mod = await import("archiver");
  
  const Zip = (mod as any).ZipArchive || (mod as any).default?.ZipArchive;
  if (typeof Zip === "function") return new Zip(options);

  const ArchiverCls = (mod as any).Archiver || (mod as any).default?.Archiver;
  if (typeof ArchiverCls === "function") return new ArchiverCls("zip", options);

  const fn = typeof mod === "function" ? mod : (mod as any).default;
  if (typeof fn === "function") return fn("zip", options);

  throw new Error(`Cannot instantiate archiver from keys: ${Object.keys(mod)}`);
}

/**
 * GET /api/client/galleries/[id]/download?token=...
 *
 * Публичный потоковый скачиватель архива по защищённому токену.
 * Не требует авторизации (токен служит пропуском).
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const { id } = await params;
    const token = request.nextUrl.searchParams.get("token");

    if (!token) {
      throw ApiError.unauthorized("Отсутствует токен скачивания");
    }

    // 1. Проверяем валидность JWT токена
    const payload = verifyDownloadToken(token);
    if (!payload) {
      throw ApiError.unauthorized("Токен истёк или недействителен");
    }

    // 2. Ищем галерею по ID из параметров запроса (params.id мог быть accessToken)
    const gallery = await prisma.gallery.findFirst({
      where: {
        OR: [{ id: id }, { accessToken: id }],
      },
      select: { id: true, title: true, status: true, allowDownload: true },
    });

    if (!gallery || gallery.status !== "ACTIVE") {
      throw ApiError.notFound("Галерея не найдена или недоступна");
    }

    // Сверяем реальный ID галереи с тем, на который выдан токен
    if (payload.galleryId !== gallery.id) {
      throw ApiError.forbidden("Токен не принадлежит этой галерее");
    }

    if (!gallery.allowDownload) {
      throw ApiError.forbidden("Скачивание запрещено");
    }

    // 3. Выборка запрошенных фото
    const photos = await prisma.photo.findMany({
      where: {
        galleryId: gallery.id,
        ...(payload.photoIds?.length ? { id: { in: payload.photoIds } } : {}),
      },
      select: {
        id: true,
        originalName: true,
        masterKey: true,
        fileSize: true,
      },
      orderBy: { sortOrder: "asc" },
    });

    if (photos.length === 0) {
      throw ApiError.notFound("Нет фотографий для скачивания");
    }

    // 4. Подготовка потоков (streaming)
    const passThrough = new PassThrough();
    const archive = await createZipArchive({ zlib: { level: 0 } });

    archive.on("error", (err: Error) => {
      console.error("[CLIENT_ARCHIVE_ERROR]:", err);
      passThrough.destroy(err);
    });

    archive.pipe(passThrough);

    // Асинхронно стягиваем файлы и пакуем на лету
    (async () => {
      try {
        const usedNames = new Set<string>();
        let addedCount = 0;

        for (const photo of photos) {
          // Уникальность имени файла
          let finalName = photo.originalName || `${photo.id}.jpg`;
          let counter = 1;
          while (usedNames.has(finalName)) {
            const parts = (photo.originalName || "").split(".");
            const ext = parts.length > 1 ? parts.pop() : "";
            const base = parts.join(".");
            finalName = ext ? `${base}-${counter}.${ext}` : `${base}-${counter}`;
            counter++;
          }
          usedNames.add(finalName);

          try {
            const stream = await getS3ObjectNodeStream(photo.masterKey);
            archive.append(stream, { name: finalName });
            addedCount++;
          } catch (fileErr: any) {
            console.warn(`[CLIENT_ZIP_STREAM] Пропущен файл ${photo.masterKey}:`, fileErr?.message);
          }
        }

        if (addedCount === 0) {
          const noFilesErr = new Error("Файлы для скачивания не найдены в хранилище");
          archive.abort();
          passThrough.destroy(noFilesErr);
          return;
        }

        await archive.finalize();
        
        // TODO: Инкрементировать downloadCount в модели Gallery (пока отсутствует в Prisma Schema)
        
      } catch (err: any) {
        console.error("[CLIENT_ZIP_STREAM] Обрыв генерации архива:", err);
        archive.abort();
        passThrough.destroy(err);
      }
    })();

    const safeTitle = gallery.title.replace(/[^a-zA-Z0-9а-яА-ЯёЁ_-]/g, "_");
    const filename = `${safeTitle || gallery.id.slice(0, 8)}.zip`;

    // Возврат Web ReadableStream
    return new Response(Readable.toWeb(passThrough) as ReadableStream, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    console.error("[CLIENT_ZIP_DOWNLOAD_ERROR]:", error);
    return handleApiError(error);
  }
}
