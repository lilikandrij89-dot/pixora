import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/guards";
import { stripe } from "@/lib/stripe";
import { handleApiError, ApiError } from "@/lib/api-error";

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/admin/billing/checkout
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // 1. Аутентифікація
    const user = await requireAuth(request);

    // 2. Валідація тіла
    const body: any = await request.json().catch(() => ({}));
    const incomingValue = (body.tier || body.plan || body.priceId || body.planName || "").toString().trim();

    // Визначаємо тариф та відповідний Price ID
    let targetTier: "PRO" | "STUDIO" = "PRO";
    let stripePriceId = process.env.STRIPE_PRO_PRICE_ID;

    if (
      incomingValue.toUpperCase() === "STUDIO" || 
      incomingValue === process.env.STRIPE_STUDIO_PRICE_ID
    ) {
      targetTier = "STUDIO";
      stripePriceId = process.env.STRIPE_STUDIO_PRICE_ID;
    } else {
      targetTier = "PRO";
      stripePriceId = process.env.STRIPE_PRO_PRICE_ID;
    }

    if (!stripePriceId || stripePriceId.startsWith("price_pro_xxx") || stripePriceId.startsWith("price_studio_xxx")) {
      return NextResponse.json(
        { 
          error: `Не вказано дійсний Stripe Price ID для тарифу ${targetTier}. Перевірте змінні STRIPE_PRO_PRICE_ID / STRIPE_STUDIO_PRICE_ID у файлі .env` 
        },
        { status: 400 }
      );
    }

    // 3. Створюємо або перевикористовуємо Stripe Customer
    let stripeCustomerId = user.stripeCustomerId;

    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name || undefined,
        metadata: {
          userId: user.id,
          studioName: user.studioName ?? "",
        },
      });

      stripeCustomerId = customer.id;

      await prisma.user.update({
        where: { id: user.id },
        data: { stripeCustomerId },
      });
    }

    // Динамічно визначаємо базовий URL
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    const protocol = request.headers.get("x-forwarded-proto") || "https";
    const dynamicUrl = origin || (host ? `${protocol}://${host}` : null);
    
    let appUrl = dynamicUrl || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    if (appUrl.includes("localhost") && process.env.VERCEL_URL) {
      appUrl = `https://${process.env.VERCEL_URL}`;
    }

    // 4. Створюємо Checkout Session
    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: stripePriceId,
          quantity: 1,
        },
      ],
      metadata: {
        userId: user.id,
        plan: targetTier,
      },
      subscription_data: {
        metadata: {
          userId: user.id,
          plan: targetTier,
        },
      },
      success_url: `${appUrl}/admin/billing?session_id={CHECKOUT_SESSION_ID}&success=true`,
      cancel_url: `${appUrl}/admin/billing?canceled=true`,
    });

    if (!session.url) {
      throw new Error("Stripe не повернув URL сесії оплати");
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    return handleApiError(error);
  }
}
