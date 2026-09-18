import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { handleApiError, ApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/admin/billing/portal
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Создаёт Stripe Billing Portal Session.
 *
 * Портал позволяет пользователю:
 *  - Сменить/обновить способ оплаты
 *  - Просмотреть историю платежей
 *  - Обновить/отменить подписку
 *
 * После действий в портале Stripe редиректит обратно на `return_url`.
 * Изменения подписки придут через webhooks (`customer.subscription.*`).
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // 1. Аутентификация через сессию
    const sessionUser = await getCurrentUser(request);
    if (!sessionUser) {
      throw ApiError.unauthorized();
    }

    // 2. Загружаем stripeCustomerId напрямую из БД
    //    getCurrentUser возвращает SafeUser без Stripe-полей — делаем отдельный select
    const dbUser = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: { stripeCustomerId: true },
    });

    if (!dbUser?.stripeCustomerId) {
      throw ApiError.badRequest("Stripe customer not found");
    }

    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    const protocol = request.headers.get("x-forwarded-proto") || "https";
    const dynamicUrl = origin || (host ? `${protocol}://${host}` : null);
    
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || dynamicUrl || "http://localhost:3000";

    // 3. Создаём сессию портала
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: dbUser.stripeCustomerId,
      return_url: `${appUrl}/dashboard/billing`,
    });

    return NextResponse.json({ url: portalSession.url });
  } catch (error) {
    return handleApiError(error);
  }
}
