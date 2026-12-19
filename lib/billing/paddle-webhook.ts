// Paddle webhook core (ADR 0004 AC-1/AC-2). Everything here is pure or takes
// its side effects as arguments, so the signed-fixture tests need no network
// and no database; app/api/webhooks/paddle/route.ts is the thin wiring.
import { NodeRuntime, Webhooks } from "@paddle/paddle-node-sdk";
import type { SubscriptionEvent } from "./entitlement";

// The SDK's HMAC provider is only registered when a `Paddle` client is built.
// We verify webhooks without an API key, so register the Node provider
// ourselves — without it isSignatureValid() silently returns false for every
// payload, valid or not (caught by the signed-fixture tests).
NodeRuntime.initialize();

export interface WebhookResult {
  status: number;
  body: { ok: boolean; result?: string; error?: string };
}

type Apply = (event: SubscriptionEvent) => Promise<"applied" | "ignored">;

// Subscription lifecycle events carry the full subscription, so their status
// is the truth. Anything else is acknowledged and ignored (Paddle retries any
// non-2xx, so unknown events must still answer 200).
const SUBSCRIPTION_EVENTS = new Set([
  "subscription.created",
  "subscription.activated",
  "subscription.updated",
  "subscription.canceled",
  "subscription.paused",
  "subscription.resumed",
  "subscription.past_due",
]);

function str(v: unknown): string | null {
  return typeof v === "string" && v.length > 0 ? v : null;
}

function date(v: unknown): Date | null {
  const s = str(v);
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Map a verified Paddle event to the entitlement merge input, or null when the
 * event is not one we act on. `user_id` in checkout custom_data is the only
 * attribution channel (set server-side when the transaction is created).
 */
export function toSubscriptionEvent(raw: {
  event_type?: unknown;
  occurred_at?: unknown;
  data?: unknown;
}): SubscriptionEvent | null {
  const occurredAt = date(raw.occurred_at);
  if (!occurredAt) return null;
  const data = (raw.data ?? {}) as Record<string, unknown>;
  const customData = (data.custom_data ?? null) as Record<string, unknown> | null;
  const userId = str(customData?.user_id);
  const paddleCustomerId = str(data.customer_id);

  if (typeof raw.event_type === "string" && SUBSCRIPTION_EVENTS.has(raw.event_type)) {
    const paddleSubscriptionId = str(data.id);
    const status = str(data.status);
    if (!paddleSubscriptionId || !paddleCustomerId || !status) return null;
    const cycle = (data.billing_cycle ?? null) as { interval?: unknown } | null;
    const period = (data.current_billing_period ?? null) as { ends_at?: unknown } | null;
    return {
      paddleCustomerId,
      paddleSubscriptionId,
      userId,
      status,
      interval: cycle?.interval === "month" || cycle?.interval === "year" ? cycle.interval : null,
      renewsAt: date(data.next_billed_at) ?? date(period?.ends_at),
      occurredAt,
    };
  }

  if (raw.event_type === "transaction.paid") {
    // Only subscription payments matter; one-off transactions carry no id.
    const paddleSubscriptionId = str(data.subscription_id);
    if (!paddleSubscriptionId || !paddleCustomerId) return null;
    return {
      paddleCustomerId,
      paddleSubscriptionId,
      userId,
      status: "active",
      occurredAt,
    };
  }

  return null;
}

/**
 * Verify, map, apply. Order matters: nothing is parsed or written before the
 * signature (HMAC over `ts:body`, 5s tolerance, constant-time compare — all
 * inside the official SDK) checks out, so unverifiable payloads have no side
 * effects. `apply` failing returns 500 so Paddle redelivers.
 */
export async function handlePaddleWebhook(args: {
  body: string;
  signature: string | null;
  secret: string;
  apply: Apply;
}): Promise<WebhookResult> {
  const { body, signature, secret, apply } = args;
  if (!signature) {
    return { status: 400, body: { ok: false, error: "Missing signature" } };
  }

  let verified = false;
  try {
    verified = await new Webhooks().isSignatureValid(body, secret, signature);
  } catch {
    // Malformed header (the SDK throws rather than returning false).
  }
  if (!verified) {
    // Bad HMAC, stale/future timestamp, or unparseable header.
    return { status: 400, body: { ok: false, error: "Invalid signature" } };
  }

  // Verified is not the same as well-formed. Parse the raw JSON ourselves
  // (not the SDK's entity constructors, which throw on payload drift): a
  // signed-but-unusable event is acknowledged, never retried forever.
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return { status: 200, body: { ok: true, result: "ignored" } };
  }
  const mapped =
    typeof parsed === "object" && parsed !== null ? toSubscriptionEvent(parsed) : null;
  if (!mapped) return { status: 200, body: { ok: true, result: "ignored" } };

  try {
    const result = await apply(mapped);
    return { status: 200, body: { ok: true, result } };
  } catch {
    return { status: 500, body: { ok: false, error: "Could not record event" } };
  }
}
