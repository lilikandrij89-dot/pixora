import { NextResponse } from "next/server";
import { buildClearCookieHeader } from "@/lib/auth";

// POST /api/auth/logout
export async function POST(): Promise<NextResponse> {
  const response = NextResponse.json({ success: true }, { status: 200 });
  // Очищаем cookie — устанавливаем maxAge: 0
  response.headers.set("Set-Cookie", buildClearCookieHeader());
  return response;
}
