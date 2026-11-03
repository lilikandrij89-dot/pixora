import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PassThrough, Readable } from "stream";
import { getS3ObjectNodeStream } from "@/lib/s3";
import { createRequire } from "module";

const require = createRequire(import.meta.url);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Safe archiver initialization for Next.js Webpack environment
async function createZipArchive(options = { zlib: { level: 0 } }): Promise<any> {
  const mod = await import("archiver");
  
  const Zip = (mod as any).ZipArchive || (mod as any).default?.ZipArchive;
  if (typeof Zip === "function") return new Zip(options);

  const ArchiverCls = (mod as any).Archiver || (mod as any).default?.Archiver;
  if (typeof ArchiverCls === "function") return new ArchiverCls("zip", options);

  const fn = typeof mod === "function" ? mod : (mod as any).default;
  if (typeof fn === "function") return fn("zip", options);

  // Fallback
  const archiver = require("archiver");
  return archiver("zip", options);
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const sectionId = searchParams.get("sectionId");
    const photoIdsParam = searchParams.get("photoIds");

    // Check if id is a valid UUID, otherwise it's an accessToken
    const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);

    // 1. Знаходимо галерею
    const gallery = await prisma.gallery.findFirst({
      where: isUuid ? { id } : { accessToken: id },
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
        expiresAt: true,
        allowDownload: true,
        user: { select: { subscriptionTier: true } }
      }
    });

    if (!gallery) {
      return NextResponse.json({ error: "Галерею не знайдено" }, { status: 404 });
    }

    const isFree = gallery.user.subscriptionTier === "FREE";
    const isExpired = 
      gallery.status === "ARCHIVED" ||
      (gallery.expiresAt ? new Date() > new Date(gallery.expiresAt) : false) ||
      (isFree && (Date.now() - new Date(gallery.createdAt).getTime()) > 30 * 24 * 60 * 60 * 1000);

    if (isExpired) {
      return NextResponse.json({ 
        error: "Термін зберігання галереї вичерпано (30 днів на тарифі «Старт»). Скачування призупинено до оновлення тарифу фотографом.",
        code: "GALLERY_EXPIRED"
      }, { status: 403 });
    }

    if (!gallery.allowDownload) {
      return NextResponse.json({ error: "Завантаження заборонено фотографом" }, { status: 403 });
    }

    const { getTierFeatures } = await import("@/lib/tier-limits");
    const tierFeatures = getTierFeatures(gallery.user.subscriptionTier);

    // 2. Фільтруємо фотографії
    let photoFilter: any = { galleryId: gallery.id };
    
    if (photoIdsParam) {
      const ids = photoIdsParam.split(",").filter(Boolean);
      photoFilter.id = { in: ids };
    } else if (sectionId) {
      photoFilter.sectionId = sectionId;
    }

    const photos = await prisma.photo.findMany({
      where: photoFilter,
      select: {
        id: true,
        masterKey: true,
        previewKey: true,
        originalName: true,
      }
    });

    if (photos.length === 0) {
      return NextResponse.json({ error: "Немає фото для завантаження" }, { status: 404 });
    }

    // Екстрений захист лімітів Vercel Compute від переповнення
    if (photos.length > 5) {
      return NextResponse.json(
        {
          error: "Пряме скачування великих архівів через сервер обмежено. Будь ласка, використовуйте завантаження через браузер (ZIP) або скачуйте фото поштучно.",
          code: "CLIENT_ZIP_REQUIRED",
        },
        { status: 429 }
      );
    }

    // 3. Формуємо ZIP стрім
    const archive = await createZipArchive({ zlib: { level: 0 } });
    const passthrough = new PassThrough();
    
    archive.on("error", (err: Error) => {
      console.error("[CLIENT_ARCHIVE_ERROR]:", err);
      passthrough.destroy(err);
    });

    archive.pipe(passthrough);

    // Додаємо фото в архів (асинхронно)
    (async () => {
      try {
        let addedCount = 0;
        const usedNames = new Set<string>();

        for (const photo of photos) {
          try {
            let finalName = photo.originalName || `${photo.id}.jpg`;
            let counter = 1;
            while (usedNames.has(finalName)) {
              const parts = finalName.split(".");
              const ext = parts.length > 1 ? parts.pop() : "";
              const base = parts.join(".");
              finalName = ext ? `${base}-${counter}.${ext}` : `${base}-${counter}`;
              counter++;
            }
            usedNames.add(finalName);

            const keyToDownload = tierFeatures.canOriginalDownload && photo.masterKey 
              ? photo.masterKey 
              : photo.previewKey;

            if (!keyToDownload) continue;

            const stream = await getS3ObjectNodeStream(keyToDownload);
            archive.append(stream, { name: finalName });
            addedCount++;
          } catch (e) {
            console.error(`Не вдалося додати фото ${photo.id}:`, e);
          }
        }
        
        if (addedCount === 0) {
          archive.abort();
          passthrough.destroy(new Error("Файли не знайдено"));
          return;
        }

        await archive.finalize();
      } catch (err: any) {
        archive.abort();
        passthrough.destroy(err);
      }
    })();

    // 4. Повертаємо повноцінний файл-архів
    const safeTitle = encodeURIComponent(gallery.title.replace(/[/\\?%*:|"<>]/g, "_"));
    return new Response(Readable.toWeb(passthrough) as any, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${safeTitle}.zip"`,
        "X-Accel-Buffering": "no",
      }
    });

  } catch (error) {
    console.error("Помилка при створенні ZIP:", error);
    return NextResponse.json({ error: "Внутрішня помилка сервера" }, { status: 500 });
  }
}
