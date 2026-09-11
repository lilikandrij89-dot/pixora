import { NextRequest, NextResponse } from "next/server";
import { PassThrough, Readable } from "node:stream";
import { prisma } from "@/lib/prisma";
import { requireGalleryOwner } from "@/lib/guards";
import { getS3ObjectNodeStream } from "@/lib/s3";
import { handleApiError, ApiError } from "@/lib/api-error";
import type { Archiver } from "archiver";

// Функция для инстанцирования архиватора из собранного Webpack модуля
async function createZipArchive(options = { zlib: { level: 0 } }): Promise<Archiver> {
  const mod = await import("archiver");
  
  // 1. Проверяем класс ZipArchive
  const Zip = (mod as any).ZipArchive || (mod as any).default?.ZipArchive;
  if (typeof Zip === "function") {
    return new Zip(options);
  }

  // 2. Проверяем конструктор Archiver
  const ArchiverCls = (mod as any).Archiver || (mod as any).default?.Archiver;
  if (typeof ArchiverCls === "function") {
    return new ArchiverCls("zip", options);
  }

  // 3. Fallback на вызов функции, если доступна
  const fn = typeof mod === "function" ? mod : (mod as any).default;
  if (typeof fn === "function") {
    return fn("zip", options);
  }

  throw new Error(`Cannot instantiate archiver from keys: ${Object.keys(mod)}`);
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/admin/galleries/[id]/download?photoIds=id1,id2
 *
 * Потоковое скачивание архива с фотографиями.
 * Использует Readable.toWeb(passThrough) для корректной передачи потока в Next.js App Router.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const { id: galleryId } = await params;
    
    // 1. Проверка прав
    const { gallery } = await requireGalleryOwner(request, galleryId);

    // 2. Получение photoIds
    const searchParams = request.nextUrl.searchParams;
    const photoIdsParam = searchParams.get("photoIds");
    const photoIds = photoIdsParam
      ? photoIdsParam.split(",").map((id) => id.trim()).filter(Boolean)
      : [];

    // 3. Выборка файлов
    const photos = await prisma.photo.findMany({
      where: {
        galleryId,
        ...(photoIds.length > 0 ? { id: { in: photoIds } } : {}),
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

    console.log("[ZIP_DOWNLOAD] Найдено фото в БД:", photos.length);

    // 4. Подготовка потоков
    const passThrough = new PassThrough();
    const archive = await createZipArchive({ zlib: { level: 0 } });

    archive.on("error", (err: Error) => {
      console.error("[ARCHIVE_ERROR]:", err);
      passThrough.destroy(err);
    });

    archive.pipe(passThrough);

    // Асинхронное наполнение архива (работает параллельно с отправкой HTTP-ответа)
    (async () => {
      try {
        const usedNames = new Set<string>();
        let addedCount = 0;

        for (const photo of photos) {
          // Уникальное имя файла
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

          // Пробуем получить поток из S3 и добавить в архив
          try {
            const stream = await getS3ObjectNodeStream(photo.masterKey);
            archive.append(stream, { name: finalName });
            addedCount++;
          } catch (fileErr: any) {
            console.warn(`[ZIP_STREAM] Пропущен файл ${photo.masterKey}:`, fileErr?.message);
          }
        }

        if (addedCount === 0) {
          // Если ни один файл не удалось скачать, прерываем стрим с ошибкой.
          // (Поскольку HTTP 200 OK уже отправлен, клиент получит обрыв скачивания/сетевую ошибку).
          const noFilesErr = new Error("Файлы для скачивания не найдены в хранилище");
          archive.abort();
          passThrough.destroy(noFilesErr);
          return;
        }

        await archive.finalize();
      } catch (err: any) {
        console.error("[ZIP_STREAM] Обрыв генерации архива:", err);
        archive.abort();
        passThrough.destroy(err);
      }
    })();

    const safeTitle = gallery.title.replace(/[^a-zA-Z0-9а-яА-ЯёЁ_-]/g, "_");
    const filename = `gallery_${safeTitle || gallery.id.slice(0, 8)}.zip`;

    // 5. Передача Node.js потока в Web API ReadableStream
    return new Response(Readable.toWeb(passThrough) as ReadableStream, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error: any) {
    console.error("[ZIP_DOWNLOAD_ERROR]:", error);
    return NextResponse.json(
      {
        message: error?.message || "Unknown error",
        stack: error?.stack,
        name: error?.name,
      },
      { status: 500 }
    );
  }
}
