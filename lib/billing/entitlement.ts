import { and, desc, eq, exists, or } from "drizzle-orm";
import { getDb } from "@/db";
import { paddleCustomers, paddleTransactions, subscriptions } from "@/db/schema";
import { catalogTier, type PaidTier } from "./catalog";

export interface SubscriptionRow {
  userId: string;
  paddleCustomerId: string;
  paddleSubscriptionId: string;
  status: string;
  interval: "month" | "year" | null;
  renewsAt: Date | null;
  updatedAt: Date;
  tier?: PaidTier | null;
}

type AccessState = Pick<SubscriptionRow, "status" | "tier">;

export function grantsPaidAccess(row: Pick<SubscriptionRow, "status"> | null | undefined): boolean {
  return row?.status === "active" || row?.status === "trialing";
}

export function isPro(row: AccessState | null | undefined): boolean {
  return grantsPaidAccess(row) &&
    (row?.tier === undefined || row.tier === "Pro" || row.tier === "Advanced");
}

export function isAdFree(row: AccessState | null | undefined): boolean {
  return isPro(row);
}

export async function getEntitlement(userId: string): Promise<SubscriptionRow | null> {
  const db = getDb();
  const ownedCheckout = db.select({ id: paddleTransactions.paddleTransactionId })
    .from(paddleTransactions)
    .where(and(
      eq(paddleTransactions.userId, userId),
      eq(paddleTransactions.paddleSubscriptionId, subscriptions.paddleSubscriptionId),
      eq(paddleTransactions.paddleCustomerId, subscriptions.paddleCustomerId),
      eq(paddleTransactions.status, "completed"),
      eq(paddleTransactions.expectedPriceId, paddleTransactions.completedPriceId),
    ));

  const rows = await db.select({
    subscription: subscriptions,
    mirroredCustomerId: paddleCustomers.paddleCustomerId,
  }).from(subscriptions)
    .leftJoin(paddleCustomers, eq(paddleCustomers.paddleCustomerId, subscriptions.paddleCustomerId))
    .where(or(eq(subscriptions.userId, userId), exists(ownedCheckout)))
    .orderBy(desc(subscriptions.updatedAt));

  const candidates = rows.map(({ subscription, mirroredCustomerId }) => ({
    ...subscription,
    userId,
    paddleCustomerId: mirroredCustomerId ?? subscription.paddleCustomerId,
    tier: subscription.priceId
      ? catalogTier(subscription.priceId)
      : subscription.userId === userId ? ("Pro" as const) : null,
  }));

  return candidates.find(isPro) ??
    candidates.find((row) => row.tier === "Starter" && grantsPaidAccess(row)) ??
    candidates[0] ?? null;
}
