"use server";

import { auth } from "@clerk/nextjs/server";
import { billingHidden } from "@/lib/billing/checkout";
import { createTrackedCheckout, sandboxPaddle } from "@/lib/billing/paddle-server";
import { pricingTiers } from "./tiers";

export async function startPricingCheckout(priceId: string) {
  if (billingHidden()) return { error: "Subscriptions aren’t available yet." };
  const { userId } = await auth();
  if (!userId) return { error: "Sign in to subscribe." };
  if (!pricingTiers()?.some((tier) => priceId === tier.priceId.month || priceId === tier.priceId.year)) {
    return { error: "The selected price is unavailable." };
  }

  try {
    const transaction = await createTrackedCheckout(sandboxPaddle(), priceId, userId);
    return { transactionId: transaction.id };
  } catch (error) {
    console.error("Could not start sandbox checkout", error instanceof Error ? error.name : "UnknownError");
    return { error: "Paddle couldn’t start checkout. Please try again." };
  }
}
