import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-10-16" as any,
});

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  let event: Stripe.Event;

  try {
    if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
      throw new Error("Missing signature or webhook secret");
    }
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err: any) {
    console.error("Webhook error:", err.message);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        
        if (session.metadata?.userId && session.metadata?.planName) {
          const planName = session.metadata.planName.toUpperCase();
          const subscriptionId = session.subscription as string;
          
          let storageLimitBytes = BigInt(5368709120); // 5 GB (Free)
          if (planName === "PRO") storageLimitBytes = BigInt(107374182400); // 100 GB
          else if (planName === "STUDIO") storageLimitBytes = BigInt(1099511627776); // 1 TB
          
          await prisma.user.update({
            where: { id: session.metadata.userId },
            data: {
              subscriptionTier: planName,
              storageLimitBytes,
              stripeSubscriptionId: subscriptionId,
            }
          });
        }
        break;
      }
      
      case "customer.subscription.updated": {
        const subscription = event.data.object as any;
        const customerId = subscription.customer as string;
        
        // Знаходимо користувача за stripeCustomerId
        const user = await prisma.user.findUnique({
          where: { stripeCustomerId: customerId }
        });
        
        if (user) {
          await prisma.user.update({
            where: { id: user.id },
            data: {
              subscriptionStatus: subscription.status,
              subscriptionPeriodEnd: new Date(subscription.current_period_end * 1000),
              cancelAtPeriodEnd: subscription.cancel_at_period_end
            }
          });
        }
        break;
      }
      
      case "customer.subscription.deleted": {
        const subscription = event.data.object as any;
        const customerId = subscription.customer as string;
        
        const user = await prisma.user.findUnique({
          where: { stripeCustomerId: customerId }
        });
        
        if (user) {
          await prisma.user.update({
            where: { id: user.id },
            data: {
              subscriptionTier: "FREE",
              subscriptionStatus: "CANCELED",
              storageLimitBytes: BigInt(5368709120), // Скидаємо до 5 GB
              stripeSubscriptionId: null,
            }
          });
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error processing webhook:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
