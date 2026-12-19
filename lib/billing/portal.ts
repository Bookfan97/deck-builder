// Customer Portal (ADR 0004 AC-6): we only ever link to Paddle's hosted page.
// No card data, cancel or plan-change logic lives here.
import type { SubscriptionRow } from "./entitlement";

export type PortalResult = { url: string } | { error: "signin" | "no_subscription" | "failed" };

export async function portalUrlFor(args: {
  userId: string | null;
  row: Pick<SubscriptionRow, "userId" | "paddleCustomerId" | "paddleSubscriptionId"> | null;
  createSession: (customerId: string, subscriptionIds: string[]) => Promise<string>;
}): Promise<PortalResult> {
  const { userId, row, createSession } = args;
  if (!userId) return { error: "signin" };
  // Only ever the caller's own row — the id is the session's, never client input.
  if (!row || row.userId !== userId) return { error: "no_subscription" };
  try {
    return { url: await createSession(row.paddleCustomerId, [row.paddleSubscriptionId]) };
  } catch {
    return { error: "failed" };
  }
}
