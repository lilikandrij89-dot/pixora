import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const getEncodedSecret = () => {
  const secret = process.env.JWT_SECRET || "super-secret-default-key-for-dev";
  return new TextEncoder().encode(secret);
};

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect /admin and /api/admin
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const token = req.cookies.get("pixora_token")?.value;

    let isValid = false;
    if (token) {
      try {
        await jwtVerify(token, getEncodedSecret());
        isValid = true;
      } catch (err) {
        // Invalid token
      }
    }

    if (!isValid) {
      if (pathname.startsWith("/api/admin")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
  ],
};
