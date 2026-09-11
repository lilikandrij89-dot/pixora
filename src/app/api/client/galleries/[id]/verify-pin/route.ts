import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { pin } = body;

    const gallery = await prisma.gallery.findFirst({
      where: {
        OR: [{ id: id }, { accessToken: id }],
        status: "ACTIVE",
      },
    });

    if (!gallery) {
      return NextResponse.json(
        { error: "Галерея не найдена или недоступна" },
        { status: 404 }
      );
    }

    if (!gallery.pinHash) {
      return NextResponse.json({ success: true, message: "PIN не требуется" });
    }

    if (!pin) {
      return NextResponse.json(
        { error: "Введите PIN-код" },
        { status: 400 }
      );
    }

    const isValid = await bcrypt.compare(pin.trim(), gallery.pinHash);

    if (!isValid) {
      return NextResponse.json(
        { error: "Неверный PIN-код" },
        { status: 401 }
      );
    }

    const token = jwt.sign(
      { galleryId: gallery.id, access: "pin_verified" },
      process.env.JWT_SECRET || "pixora-secret-key",
      { expiresIn: "24h" }
    );

    const response = NextResponse.json({ success: true });
    response.cookies.set(`gallery_session_${gallery.id}`, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24, // 24 hours
      secure: process.env.NODE_ENV === "production",
    });

    return response;
  } catch (error) {
    console.error("[PIN_VERIFY_ERROR]:", error);
    return NextResponse.json(
      { error: "Внутренняя ошибка сервера" },
      { status: 500 }
    );
  }
}
