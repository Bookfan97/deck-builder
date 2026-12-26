// Customer Portal (ADR 0004 AC-6): we only ever link to Paddle's hosted page.
// No card data, cancel or plan-change logic lives here.
import type { SubscriptionRow } from "./entitlement";

export type PortalResult = { url: string } | { error: "signin" | "no_subscription" | "failed" };

// Defense in depth (QA report 2026-12-25): the URL comes from Paddle's own
// response, never from request input, but it must still be an https origin
// under paddle.com before we hand it to the user as a portal link.
function isPaddleOrigin(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" && hostname.endsWith(".paddle.com");
  } catch {
    return false;
  }
}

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
    const url = await createSession(row.paddleCustomerId, [row.paddleSubscriptionId]);
    if (!isPaddleOrigin(url)) return { error: "failed" };
    return { url };
  } catch {
    return { error: "failed" };
  }
}
