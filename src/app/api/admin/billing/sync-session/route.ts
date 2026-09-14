import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/guards";
import { stripe } from "@/lib/stripe";
import { handleApiError, ApiError } from "@/lib/api-error";
import { STORAGE_LIMITS_BYTES } from "@/lib/storage-quota";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const user = await requireAuth(request);
    
    const body = await request.json();
    const { sessionId } = body;
    
    if (!sessionId) {
      throw ApiError.badRequest("sessionId не вказано");
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["subscription"],
    });

    if (session.customer !== user.stripeCustomerId && session.customer !== null) {
      throw ApiError.forbidden("Сесія належить іншому користувачу");
    }

    if (session.status === "complete") {
      const subscription = session.subscription as any;
      if (subscription && subscription.items && subscription.items.data.length > 0) {
        const priceId = subscription.items.data[0].price.id;
        let targetTier = "FREE";
        if (priceId === process.env.STRIPE_PRO_PRICE_ID) targetTier = "PRO";
        if (priceId === process.env.STRIPE_STUDIO_PRICE_ID) targetTier = "STUDIO";
        
        const storageLimitBytes = STORAGE_LIMITS_BYTES[targetTier as keyof typeof STORAGE_LIMITS_BYTES];

        await prisma.user.update({
          where: { id: user.id },
          data: {
            subscriptionTier: targetTier,
            subscriptionStatus: "ACTIVE",
            stripeSubscriptionId: typeof session.subscription === "string" ? session.subscription : subscription.id,
            stripePriceId: priceId,
            storageLimitBytes: BigInt(storageLimitBytes),
          },
        });
      }
    }

    return NextResponse.json({ success: true, status: session.status });
  } catch (error) {
    return handleApiError(error);
  }
}
