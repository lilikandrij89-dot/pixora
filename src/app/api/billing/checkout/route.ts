import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getServerUser } from "@/lib/auth";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-10-16" as any,
});

export async function POST(req: Request) {
  try {
    const user = await getServerUser();
    if (!user) {
      return NextResponse.json({ error: "Не авторизовано" }, { status: 401 });
    }

    const { priceId, planName } = await req.json();

    // Отримуємо актуального користувача з БД для доступу до stripeCustomerId
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { stripeCustomerId: true, email: true, id: true }
    });

    if (!dbUser) {
      return NextResponse.json({ error: "Користувача не знайдено" }, { status: 404 });
    }

    let customerId = dbUser.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: dbUser.email,
        metadata: { userId: dbUser.id },
      });
      customerId = customer.id;
      await prisma.user.update({
        where: { id: dbUser.id },
        data: { stripeCustomerId: customerId },
      });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/admin/billing?success=true`,
      cancel_url: `${appUrl}/admin/billing?canceled=true`,
      metadata: { userId: dbUser.id, planName },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Помилка Stripe Checkout:", error);
    return NextResponse.json({ error: "Не вдалося створити сесію оплати" }, { status: 500 });
  }
}
