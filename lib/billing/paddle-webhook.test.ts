import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { handlePaddleWebhook } from "./paddle-webhook";

const { recordCustomer, recordSubscription, recordCompletedTransaction } = vi.hoisted(() => ({
  recordCustomer: vi.fn(async () => {}),
  recordSubscription: vi.fn(async () => {}),
  recordCompletedTransaction: vi.fn(async () => {}),
}));
vi.mock("./paddle-mirror", () => ({ recordCustomer, recordSubscription, recordCompletedTransaction }));

const secret = "pdl_ntfset_test_secret";
const now = new Date().toISOString();

function body(type: string, data: object) {
  return JSON.stringify({ event_id: "evt_01", event_type: type, occurred_at: now, data }, null, 2);
}

function sign(raw: string, timestamp = Math.floor(Date.now() / 1000), key = secret) {
  return `ts=${timestamp};h1=${createHmac("sha256", key).update(`${timestamp}:${raw}`).digest("hex")}`;
}

const customer = body("customer.created", { id: "ctm_01", email: "test@example.com", status: "active" });

describe("signed Paddle webhook", () => {
  it.each([
    ["tampered input", customer + " ", sign(customer)],
    ["wrong secret", customer, sign(customer, undefined, "wrong")],
    ["stale timestamp", customer, sign(customer, Math.floor(Date.now() / 1000) - 60)],
    ["missing header", customer, null],
  ])("rejects %s before dispatch", async (_, raw, signature) => {
    const apply = vi.fn(async () => "applied" as const);
    expect((await handlePaddleWebhook({ body: raw, signature, secret, apply })).status).toBe(400);
    expect(apply).not.toHaveBeenCalled();
  });

  it.each(["customer.created", "customer.updated"])("dispatches %s", async (eventType) => {
    const raw = customer.replace("customer.created", eventType);
    expect(await handlePaddleWebhook({ body: raw, signature: sign(raw), secret }))
      .toMatchObject({ status: 200, body: { result: "applied" } });
    expect(recordCustomer).toHaveBeenLastCalledWith(expect.objectContaining({
      eventType, data: expect.objectContaining({ id: "ctm_01", email: "test@example.com" }),
    }));
  });

  it.each(["subscription.created", "subscription.updated", "subscription.canceled"])("dispatches %s", async (eventType) => {
    const raw = body(eventType, {
      id: "sub_01", customer_id: "ctm_01", status: "trialing",
      items: [], billing_cycle: { interval: "month", frequency: 1 },
      scheduled_change: { action: "cancel", effective_at: now },
    });
    expect((await handlePaddleWebhook({ body: raw, signature: sign(raw), secret })).status).toBe(200);
    expect(recordSubscription).toHaveBeenLastCalledWith(expect.objectContaining({
      id: "sub_01", status: "trialing", scheduledChange: expect.objectContaining({ action: "cancel" }),
    }), now);
  });

  it("dispatches transaction.completed and acknowledges unrelated events", async () => {
    const raw = body("transaction.completed", { id: "txn_01", items: [], payments: [], subscription_id: "sub_01" });
    expect((await handlePaddleWebhook({ body: raw, signature: sign(raw), secret })).status).toBe(200);
    expect(recordCompletedTransaction).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ id: "txn_01", subscriptionId: "sub_01" }),
    }));
    const other = body("future.event", {});
    expect(await handlePaddleWebhook({ body: other, signature: sign(other), secret }))
      .toMatchObject({ status: 200, body: { result: "ignored" } });
  });

  it("returns a retryable error when persistence fails", async () => {
    recordCustomer.mockRejectedValueOnce(new Error("Database offline"));
    expect((await handlePaddleWebhook({ body: customer, signature: sign(customer), secret })).status).toBe(500);
  });
});
