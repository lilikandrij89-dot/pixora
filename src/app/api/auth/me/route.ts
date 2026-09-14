import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";

// GET /api/auth/me
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const user = await getCurrentUser(request);

    if (!user) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
      studioName: user.studioName,
      createdAt: user.createdAt,
      subscriptionTier: user.subscriptionTier,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
