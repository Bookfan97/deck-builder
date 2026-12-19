import { applySubscriptionEvent } from "@/lib/billing/entitlement";
import { webhookSecret } from "@/lib/billing/checkout";
import { handlePaddleWebhook } from "@/lib/billing/paddle-webhook";

// ADR 0004: the only writer of the subscriptions table. Deliberately outside
// Arcjet — Paddle's retries must never be rate-limited; the signature is the
// guard. Without the webhook secret the endpoint is dormant (AC-4).
export async function POST(request: Request): Promise<Response> {
  const secret = webhookSecret();
  if (!secret) {
    return Response.json({ ok: false, error: "Billing is not configured" }, { status: 503 });
  }
  // The signature covers the exact bytes, so read text — never re-serialize.
  const body = await request.text();
  const { status, body: payload } = await handlePaddleWebhook({
    body,
    signature: request.headers.get("paddle-signature"),
    secret,
    apply: applySubscriptionEvent,
  });
  return Response.json(payload, { status });
}
