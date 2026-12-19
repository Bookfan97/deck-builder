import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { applyEvent, isPro, type SubscriptionEvent, type SubscriptionRow } from "./entitlement";
import { handlePaddleWebhook } from "./paddle-webhook";

// ADR 0004 AC-1/AC-2: payloads are signed exactly as Paddle signs them
// (`ts:body` HMAC-SHA256, header `ts=…;h1=…`), so the official SDK verifier
// is exercised for real — no mocking of the security boundary.

const SECRET = "pdl_ntfset_test_secret";

function sign(body: string, ts = Math.floor(Date.now() / 1000), secret = SECRET): string {
  const h1 = createHmac("sha256", secret).update(`${ts}:${body}`).digest("hex");
  return `ts=${ts};h1=${h1}`;
}

function subscriptionBody(overrides: Record<string, unknown> = {}, occurredAt = new Date().toISOString()) {
  return JSON.stringify({
    event_id: "evt_01",
    event_type: "subscription.created",
    occurred_at: occurredAt,
    notification_id: "ntf_01",
    data: {
      id: "sub_01",
      status: "active",
      customer_id: "ctm_01",
      address_id: "add_01",
      business_id: null,
      currency_code: "USD",
      created_at: occurredAt,
      updated_at: occurredAt,
      started_at: occurredAt,
      first_billed_at: occurredAt,
      next_billed_at: "2027-01-19T10:00:00Z",
      paused_at: null,
      canceled_at: null,
      discount: null,
      collection_mode: "automatic",
      billing_details: null,
      current_billing_period: { starts_at: occurredAt, ends_at: "2027-01-19T10:00:00Z" },
      billing_cycle: { interval: "month", frequency: 1 },
      scheduled_change: null,
      items: [],
      custom_data: { user_id: "user_abc" },
      import_meta: null,
      ...overrides,
    },
  });
}

// In-memory stand-in for the DB wrapper: same merge rule, no network.
function memoryApply() {
  let row: SubscriptionRow | null = null;
  const apply = vi.fn(async (e: SubscriptionEvent) => {
    const next = applyEvent(row, e);
    if (!next) return "ignored" as const;
    row = next;
    return "applied" as const;
  });
  return { apply, get: () => row };
}

describe("handlePaddleWebhook — signature (AC-1)", () => {
  it("accepts a correctly signed event and applies it", async () => {
    const { apply, get } = memoryApply();
    const body = subscriptionBody();
    const res = await handlePaddleWebhook({ body, signature: sign(body), secret: SECRET, apply });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, result: "applied" });
    expect(get()).toMatchObject({
      userId: "user_abc",
      paddleSubscriptionId: "sub_01",
      status: "active",
      interval: "month",
    });
    expect(isPro(get())).toBe(true);
  });

  it("rejects a tampered body without side effects", async () => {
    const { apply } = memoryApply();
    const body = subscriptionBody();
    const tampered = body.replace("user_abc", "user_evil");
    const res = await handlePaddleWebhook({
      body: tampered,
      signature: sign(body),
      secret: SECRET,
      apply,
    });
    expect(res.status).toBe(400);
    expect(apply).not.toHaveBeenCalled();
  });

  it("rejects a signature made with the wrong secret", async () => {
    const { apply } = memoryApply();
    const body = subscriptionBody();
    const res = await handlePaddleWebhook({
      body,
      signature: sign(body, undefined, "other_secret"),
      secret: SECRET,
      apply,
    });
    expect(res.status).toBe(400);
    expect(apply).not.toHaveBeenCalled();
  });

  it("rejects a stale timestamp (outside the 5s tolerance)", async () => {
    const { apply } = memoryApply();
    const body = subscriptionBody();
    const old = Math.floor(Date.now() / 1000) - 60;
    const res = await handlePaddleWebhook({
      body,
      signature: sign(body, old),
      secret: SECRET,
      apply,
    });
    expect(res.status).toBe(400);
    expect(apply).not.toHaveBeenCalled();
  });

  it.each([
    ["missing header", null],
    ["garbage header", "not-a-signature"],
    ["header without h1", "ts=123"],
  ])("rejects %s", async (_name, signature) => {
    const { apply } = memoryApply();
    const res = await handlePaddleWebhook({
      body: subscriptionBody(),
      signature,
      secret: SECRET,
      apply,
    });
    expect(res.status).toBe(400);
    expect(apply).not.toHaveBeenCalled();
  });
});

describe("handlePaddleWebhook — truth events (AC-2)", () => {
  it("replaying the same signed event is idempotent", async () => {
    const { apply, get } = memoryApply();
    const body = subscriptionBody();
    await handlePaddleWebhook({ body, signature: sign(body), secret: SECRET, apply });
    const first = get();
    const res = await handlePaddleWebhook({ body, signature: sign(body), secret: SECRET, apply });
    expect(res.status).toBe(200);
    expect(get()).toEqual(first);
  });

  it("a cancel revokes Pro, and an older replayed activation cannot un-cancel", async () => {
    const { apply, get } = memoryApply();
    const created = subscriptionBody({}, "2026-12-19T10:00:00Z");
    const canceled = JSON.stringify({
      ...JSON.parse(subscriptionBody({ status: "canceled", canceled_at: "2026-12-19T11:00:00Z" }, "2026-12-19T11:00:00Z")),
      event_type: "subscription.canceled",
    });
    await handlePaddleWebhook({ body: created, signature: sign(created), secret: SECRET, apply });
    await handlePaddleWebhook({ body: canceled, signature: sign(canceled), secret: SECRET, apply });
    expect(isPro(get())).toBe(false);

    const late = await handlePaddleWebhook({
      body: created,
      signature: sign(created),
      secret: SECRET,
      apply,
    });
    expect(late.body).toEqual({ ok: true, result: "ignored" });
    expect(isPro(get())).toBe(false);
  });

  it("transaction.paid for a subscription records active; one-off transactions are ignored", async () => {
    const { apply, get } = memoryApply();
    const paid = (subscription_id: string | null) =>
      JSON.stringify({
        event_id: "evt_02",
        event_type: "transaction.paid",
        occurred_at: new Date().toISOString(),
        notification_id: "ntf_02",
        data: {
          id: "txn_01",
          status: "paid",
          customer_id: "ctm_01",
          subscription_id,
          custom_data: { user_id: "user_abc" },
          items: [],
          details: { totals: {}, line_items: [] },
          payments: [],
          currency_code: "USD",
        },
      });

    const oneOff = paid(null);
    const r1 = await handlePaddleWebhook({ body: oneOff, signature: sign(oneOff), secret: SECRET, apply });
    expect(r1.body).toEqual({ ok: true, result: "ignored" });
    expect(apply).not.toHaveBeenCalled();

    const sub = paid("sub_01");
    const r2 = await handlePaddleWebhook({ body: sub, signature: sign(sub), secret: SECRET, apply });
    expect(r2.body).toEqual({ ok: true, result: "applied" });
    expect(isPro(get())).toBe(true);
  });

  it("an event without custom_data.user_id cannot create an entitlement", async () => {
    const { apply, get } = memoryApply();
    const body = subscriptionBody({ custom_data: null });
    const res = await handlePaddleWebhook({ body, signature: sign(body), secret: SECRET, apply });
    expect(res.body).toEqual({ ok: true, result: "ignored" });
    expect(get()).toBeNull();
  });

  it("acknowledges unrelated event types with 200 so Paddle stops retrying", async () => {
    const { apply } = memoryApply();
    const body = JSON.stringify({
      event_id: "evt_03",
      event_type: "customer.created",
      occurred_at: new Date().toISOString(),
      notification_id: "ntf_03",
      data: { id: "ctm_01", status: "active", name: null, email: "x@example.com", marketing_consent: false, locale: "en", created_at: new Date().toISOString(), updated_at: new Date().toISOString(), custom_data: null, import_meta: null },
    });
    const res = await handlePaddleWebhook({ body, signature: sign(body), secret: SECRET, apply });
    expect(res).toEqual({ status: 200, body: { ok: true, result: "ignored" } });
    expect(apply).not.toHaveBeenCalled();
  });

  it("acknowledges a correctly signed but non-JSON body instead of retrying forever", async () => {
    const { apply } = memoryApply();
    const body = "not json at all";
    const res = await handlePaddleWebhook({ body, signature: sign(body), secret: SECRET, apply });
    expect(res).toEqual({ status: 200, body: { ok: true, result: "ignored" } });
    expect(apply).not.toHaveBeenCalled();
  });

  it("returns 500 when the write fails so Paddle redelivers", async () => {
    const body = subscriptionBody();
    const res = await handlePaddleWebhook({
      body,
      signature: sign(body),
      secret: SECRET,
      apply: async () => {
        throw new Error("db down");
      },
    });
    expect(res.status).toBe(500);
  });
});
