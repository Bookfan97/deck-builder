// Pro entitlement (ADR 0004): the Postgres subscriptions row is the stored
// fact, written only by the Paddle webhook. `applyEvent` is the pure merge
// rule (idempotent on replay, never regresses by event time, never reassigns
// a row's user); the thin DB wrappers around it are exercised end to end by
// the webhook slice and its fixtures.
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { subscriptions } from "@/db/schema";

export interface SubscriptionEvent {
  paddleCustomerId: string;
  paddleSubscriptionId: string;
  /** From checkout custom_data; required to create a row, ignored on updates. */
  userId?: string | null;
  status: string;
  interval?: "month" | "year" | null;
  renewsAt?: Date | null;
  /** Event time from Paddle — the ordering key (arrival order means nothing). */
  occurredAt: Date;
}

export interface SubscriptionRow {
  userId: string;
  paddleCustomerId: string;
  paddleSubscriptionId: string;
  status: string;
  interval: "month" | "year" | null;
  renewsAt: Date | null;
  updatedAt: Date;
}

/**
 * What the row becomes after `event`, or null when the event must not write:
 * - no current row and no userId → the event cannot attribute an entitlement
 *   to anyone, so it is dropped (webhook-as-truth cannot grant the unknown)
 * - event strictly older than the stored row → out-of-order delivery; applying
 *   it would regress status (AC-2). Equal timestamps re-apply the same values,
 *   which is idempotent, so replays are harmless either way
 * - the row's userId is never taken from an event — entitlements cannot be
 *   reassigned between accounts by webhook content
 */
export function applyEvent(
  current: SubscriptionRow | null,
  event: SubscriptionEvent,
): SubscriptionRow | null {
  if (!current) {
    if (!event.userId) return null;
    return {
      userId: event.userId,
      paddleCustomerId: event.paddleCustomerId,
      paddleSubscriptionId: event.paddleSubscriptionId,
      status: event.status,
      interval: event.interval ?? null,
      renewsAt: event.renewsAt ?? null,
      updatedAt: event.occurredAt,
    };
  }
  if (event.occurredAt < current.updatedAt) return null;
  return {
    ...current,
    paddleCustomerId: event.paddleCustomerId || current.paddleCustomerId,
    paddleSubscriptionId: event.paddleSubscriptionId || current.paddleSubscriptionId,
    status: event.status,
    interval: event.interval ?? current.interval,
    renewsAt: event.renewsAt ?? current.renewsAt,
    updatedAt: event.occurredAt,
  };
}

/**
 * Guard for the resubscribe path (row found by event.userId, not by
 * subscription id). Event content must not be able to replace an account's
 * live, different subscription: takeover is allowed only when the stored one
 * is canceled (past_due/paused/trialing are still live) or belongs to the same Paddle customer. This backs up the
 * rule that custom_data.user_id is only ever set server-side at checkout.
 */
export function canReplaceByUser(
  existing: SubscriptionRow,
  event: Pick<SubscriptionEvent, "paddleSubscriptionId" | "paddleCustomerId">,
): boolean {
  if (existing.paddleSubscriptionId === event.paddleSubscriptionId) return true;
  return existing.status === "canceled" || existing.paddleCustomerId === event.paddleCustomerId;
}

/**
 * The single feature gate (ADR 0004 AC-3). Only `active` grants Pro: Paddle
 * keeps a cancel-at-period-end subscription `active` until it ends, and
 * `past_due` deliberately does not grant access — dunning policy is a
 * revenue-ops decision to revisit with real data (strategy §9).
 */
export function isPro(row: Pick<SubscriptionRow, "status"> | null | undefined): boolean {
  return row?.status === "active";
}

/**
 * Ad-free is a standing entitlement of Pro (strategy §4). Derived rather than
 * stored: a separate flag would only duplicate `status` and could drift from
 * it. Ads don't render yet; whatever eventually does must ask this.
 */
export function isAdFree(row: Pick<SubscriptionRow, "status"> | null | undefined): boolean {
  return isPro(row);
}

export async function getEntitlement(userId: string): Promise<SubscriptionRow | null> {
  const rows = await getDb()
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);
  return rows[0] ?? null;
}

async function findBySubscriptionId(
  paddleSubscriptionId: string,
): Promise<SubscriptionRow | null> {
  const rows = await getDb()
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.paddleSubscriptionId, paddleSubscriptionId))
    .limit(1);
  return rows[0] ?? null;
}

/**
 * Webhook-shaped upsert: resolve the current row (by subscription id, else by
 * the event's user for a resubscribe), apply the pure merge, write with
 * on-conflict-update on the user PK. Returns whether a write happened.
 */
export async function applySubscriptionEvent(
  event: SubscriptionEvent,
): Promise<"applied" | "ignored"> {
  const bySub = await findBySubscriptionId(event.paddleSubscriptionId);
  const byUser = !bySub && event.userId ? await getEntitlement(event.userId) : null;
  if (byUser && !canReplaceByUser(byUser, event)) return "ignored";
  const existing = bySub ?? byUser;
  const next = applyEvent(existing, event);
  if (!next) return "ignored";
  await getDb()
    .insert(subscriptions)
    .values(next)
    .onConflictDoUpdate({
      target: subscriptions.userId,
      set: {
        paddleCustomerId: next.paddleCustomerId,
        paddleSubscriptionId: next.paddleSubscriptionId,
        status: next.status,
        interval: next.interval,
        renewsAt: next.renewsAt,
        updatedAt: next.updatedAt,
      },
    });
  return "applied";
}
