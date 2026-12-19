import { afterEach, describe, expect, it, vi } from "vitest";

// The route must be dormant without a secret (AC-4) and must reject an
// unverifiable payload before any database access (AC-1) — the DB module is
// mocked to throw so reaching it would fail the test.
vi.mock("@/lib/billing/entitlement", () => ({
  applySubscriptionEvent: vi.fn(async () => {
    throw new Error("database must not be touched");
  }),
}));

import { POST } from "@/app/api/webhooks/paddle/route";

const req = (headers: Record<string, string> = {}) =>
  new Request("http://localhost/api/webhooks/paddle", {
    method: "POST",
    headers,
    body: JSON.stringify({ event_type: "subscription.created" }),
  });

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/webhooks/paddle", () => {
  it("is dormant (503) when PADDLE_WEBHOOK_SECRET is unset", async () => {
    vi.stubEnv("PADDLE_WEBHOOK_SECRET", "");
    const res = await POST(req({ "paddle-signature": "ts=1;h1=abc" }));
    expect(res.status).toBe(503);
  });

  it("rejects a missing signature header with 400", async () => {
    vi.stubEnv("PADDLE_WEBHOOK_SECRET", "secret");
    expect((await POST(req())).status).toBe(400);
  });

  it("rejects a bad signature with 400 and never touches the database", async () => {
    vi.stubEnv("PADDLE_WEBHOOK_SECRET", "secret");
    const res = await POST(req({ "paddle-signature": `ts=${Math.floor(Date.now() / 1000)};h1=deadbeef` }));
    expect(res.status).toBe(400);
  });
});
