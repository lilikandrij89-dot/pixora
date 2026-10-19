import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { secureRoute } from "@/lib/security/secure-route";
import { pagination, singleLine, uuid } from "@/lib/security/schemas";

/**
 * ПРИМЕР защищённого роута. Скопируйте как шаблон для новых эндпоинтов или удалите перед релизом.
 *
 * Что здесь происходит помимо слоёв из middleware / next.config:
 *  - auth: "required"      → JWT из HttpOnly-cookie проверяется на сервере (не только на Edge)
 *  - strict-схемы          → лишний ключ, неверный тип, дубликат query-параметра = 400 + алерт в логи
 *  - IDOR                  → владение проверяется ВНУТРИ SQL-условия (`userId: user.id`), а не после выборки;
 *                            чужой ресурс неотличим от несуществующего (404, без oracle «существует/нет»)
 *  - mass assignment       → в БД пишутся явно перечисленные поля, никогда не `data: body`
 *  - инъекции              → в Prisma идут только значения, прошедшие z.string().uuid() / singleLine();
 *                            объект вида { "$ne": null } или { contains: "" } не пройдёт z.string()
 */

// ── GET /api/example?galleryId=<uuid>&limit=20&offset=0 ──────────────────────

export const GET = secureRoute({
  auth: "required",
  query: z.object({ galleryId: uuid, ...pagination }),
  handler: async ({ user, query }) => {
    const gallery = await prisma.gallery.findFirst({
      where: { id: query.galleryId, userId: user.id }, // владение — часть запроса
      select: { id: true },
    });
    if (!gallery) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const sections = await prisma.gallerySection.findMany({
      where: { galleryId: gallery.id },
      orderBy: { position: "asc" },
      take: query.limit,
      skip: query.offset,
      select: { id: true, title: true, position: true, createdAt: true }, // whitelist полей ответа
    });

    return NextResponse.json({ sections });
  },
});

// ── POST /api/example  { "galleryId": "<uuid>", "title": "Церемония" } ───────

export const POST = secureRoute({
  auth: "required",
  body: z.object({ galleryId: uuid, title: singleLine(100) }),
  maxBodyBytes: 4 * 1024,
  handler: async ({ user, body }) => {
    const gallery = await prisma.gallery.findFirst({
      where: { id: body.galleryId, userId: user.id },
      select: { id: true },
    });
    if (!gallery) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const position = await prisma.gallerySection.count({ where: { galleryId: gallery.id } });

    const section = await prisma.gallerySection.create({
      // Явный список полей. `position` вычисляет сервер, клиент повлиять на него не может.
      data: { galleryId: gallery.id, title: body.title, position },
      select: { id: true, title: true, position: true },
    });

    return NextResponse.json({ section }, { status: 201 });
  },
});
