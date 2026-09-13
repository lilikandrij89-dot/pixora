import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getPresignedUploadUrl, getPublicUrl } from "@/lib/s3";
import { handleApiError, ApiError } from "@/lib/api-error";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) throw ApiError.unauthorized();

    const body = await req.json();
    const { type, fileName, contentType } = body;

    if (!type || !["avatar", "logo"].includes(type)) {
      throw ApiError.badRequest("Невірний тип файлу (тільки avatar або logo)");
    }
    if (!fileName || !contentType) {
      throw ApiError.badRequest("Не вказано fileName або contentType");
    }

    const fileExt = fileName.split(".").pop();
    const key = `branding/${user.id}/${type}-${Date.now()}.${fileExt}`;
    
    // Получаем URL для загрузки напрямую с клиента на S3
    const uploadUrl = await getPresignedUploadUrl(key, contentType);
    
    // Также формируем и сохраняем public URL в базу
    const publicUrl = getPublicUrl(key);
    
    if (type === "avatar") {
      await prisma.user.update({ where: { id: user.id }, data: { avatarUrl: publicUrl } });
    } else {
      await prisma.user.update({ where: { id: user.id }, data: { logoUrl: publicUrl } });
    }

    return NextResponse.json({ uploadUrl, publicUrl, key });
  } catch (error) {
    return handleApiError(error);
  }
}
