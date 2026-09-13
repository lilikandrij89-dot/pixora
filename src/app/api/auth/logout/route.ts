import { NextResponse } from "next/server";
import { buildClearCookieHeader } from "@/lib/auth";

// POST /api/auth/logout
export async function POST(request: Request): Promise<NextResponse> {
  const url = new URL("/login", request.url);
  const response = NextResponse.redirect(url, { status: 302 });
  response.headers.set("Set-Cookie", buildClearCookieHeader());
  return response;
}
