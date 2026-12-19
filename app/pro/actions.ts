"use server";

import { auth } from "@clerk/nextjs/server";
import { getEntitlement, isPro } from "@/lib/billing/entitlement";
import {
  billingConfig,
  createCheckout,
  paddleTransactionCreator,
  type CheckoutResult,
} from "@/lib/billing/checkout";

// auth() throws when Clerk keys/middleware aren't installed — same as signed-out.
async function currentUserId(): Promise<string | null> {
  try {
    return (await auth()).userId;
  } catch {
    return null;
  }
}

// The only client input is the interval. The user id is read from the session
// here — never accepted as an argument — so custom_data.user_id cannot be forged.
export async function startCheckoutAction(interval: unknown): Promise<CheckoutResult> {
  const config = billingConfig();
  const userId = await currentUserId();
  let alreadyPro = false;
  if (config && userId) {
    try {
      alreadyPro = isPro(await getEntitlement(userId));
    } catch {
      return { error: "failed" };
    }
  }
  return createCheckout({
    userId,
    interval,
    config,
    alreadyPro,
    createTransaction: config ? paddleTransactionCreator(config) : async () => {
      throw new Error("unreachable: createCheckout refuses without config");
    },
  });
}
