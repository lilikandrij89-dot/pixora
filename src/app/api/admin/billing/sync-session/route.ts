import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/guards";
import { stripe } from "@/lib/stripe";
import { handleApiError, ApiError } from "@/lib/api-error";
import { STORAGE_LIMITS_BYTES } from "@/lib/storage-quota";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const user = await requireAuth(request);
    
    const body = await request.json().catch(() => ({}));
    const { sessionId } = body;
    
    if (!sessionId) {
      throw ApiError.badRequest("sessionId не вказано");
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["subscription"],
    });

    const sessionUserId = (session.metadata?.userId) || 
      ((session.subscription as any)?.metadata?.userId);

    const isOwner = 
      (session.customer && session.customer === user.stripeCustomerId) ||
      (sessionUserId && sessionUserId === user.id) ||
      (!user.stripeCustomerId);

    if (!isOwner) {
      throw ApiError.forbidden("Сесія належить іншому користувачу");
    }

    if (session.status === "complete") {
      const subscription = session.subscription as any;
      if (subscription) {
        const priceId = subscription.items?.data?.[0]?.price?.id;
        const planMeta = subscription.metadata?.plan?.toUpperCase() || session.metadata?.plan?.toUpperCase();
        
        let targetTier: "PRO" | "STUDIO" = "PRO";
        if (planMeta === "STUDIO" || priceId === process.env.STRIPE_STUDIO_PRICE_ID) {
          targetTier = "STUDIO";
        } else {
          targetTier = "PRO";
        }

        const storageLimitBytes = STORAGE_LIMITS_BYTES[targetTier];

        await prisma.user.update({
          where: { id: user.id },
          data: {
            subscriptionTier: targetTier,
            subscriptionStatus: "ACTIVE",
            stripeCustomerId: (session.customer as string) || user.stripeCustomerId,
            stripeSubscriptionId: typeof session.subscription === "string" ? session.subscription : subscription.id,
            stripePriceId: priceId,
            storageLimitBytes: BigInt(storageLimitBytes),
          },
        });

        return NextResponse.json({ 
          success: true, 
          status: session.status,
          tier: targetTier,
          storageLimitBytes: storageLimitBytes
        });
      }
    }

    return NextResponse.json({ success: true, status: session.status });
  } catch (error) {
    return handleApiError(error);
  }
}
