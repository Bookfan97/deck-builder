import { describe, it, expect } from "vitest";
import { applyEvent, canReplaceByUser, isPro, type SubscriptionEvent, type SubscriptionRow } from "./entitlement";

// ADR 0004 AC-2/AC-3: the merge rule is pure so idempotency and no-regression
// are provable without a database; the webhook slice wires it to real events.

const T1 = new Date("2026-12-19T11:00:00Z");
const T2 = new Date("2026-12-19T12:00:00Z");

function event(overrides: Partial<SubscriptionEvent> = {}): SubscriptionEvent {
  return {
    paddleCustomerId: "cus_1",
    paddleSubscriptionId: "sub_1",
    userId: "user_1",
    status: "active",
    interval: "month",
    renewsAt: T2,
    occurredAt: T1,
    ...overrides,
  };
}

const activeRow: SubscriptionRow = {
  userId: "user_1",
  paddleCustomerId: "cus_1",
  paddleSubscriptionId: "sub_1",
  status: "active",
  interval: "month",
  renewsAt: T2,
  updatedAt: T1,
};

describe("applyEvent", () => {
  it("creates a row when the event carries a userId", () => {
    expect(applyEvent(null, event())).toEqual({
      userId: "user_1",
      paddleCustomerId: "cus_1",
      paddleSubscriptionId: "sub_1",
      status: "active",
      interval: "month",
      renewsAt: T2,
      updatedAt: T1,
    });
  });

  it("drops an attributable-less first event (cannot grant the unknown)", () => {
    expect(applyEvent(null, event({ userId: null }))).toBeNull();
    expect(applyEvent(null, event({ userId: undefined }))).toBeNull();
  });

  it("is idempotent: replaying the same event changes nothing (AC-2)", () => {
    const again = applyEvent(activeRow, event());
    expect(again).toEqual(activeRow);
  });

  it("never regresses: an older event is ignored (AC-2)", () => {
    const cancelled: SubscriptionRow = { ...activeRow, status: "canceled", updatedAt: T2 };
    const staleActive = applyEvent(cancelled, event({ status: "active", occurredAt: T1 }));
    expect(staleActive).toBeNull();
  });

  it("applies newer events, including cancellation", () => {
    const next = applyEvent(activeRow, event({ status: "canceled", occurredAt: T2 }));
    expect(next?.status).toBe("canceled");
    expect(next?.updatedAt).toEqual(T2);
  });

  it("never reassigns the row's user from event content", () => {
    const hijack = applyEvent(activeRow, event({ userId: "attacker", occurredAt: T2 }));
    expect(hijack?.userId).toBe("user_1");
  });

  it("keeps interval/renewsAt when a later event omits them", () => {
    const next = applyEvent(activeRow, event({ status: "canceled", occurredAt: T2, interval: null, renewsAt: null }));
    expect(next?.interval).toBe("month");
    expect(next?.renewsAt).toEqual(T2);
  });
});

describe("isPro (AC-3)", () => {
  it("grants only active status", () => {
    expect(isPro({ status: "active" })).toBe(true);
    expect(isPro({ status: "canceled" })).toBe(false);
    expect(isPro({ status: "past_due" })).toBe(false);
    expect(isPro({ status: "paused" })).toBe(false);
    expect(isPro(null)).toBe(false);
    expect(isPro(undefined)).toBe(false);
  });
});

describe("canReplaceByUser (resubscribe guard)", () => {
  const row: SubscriptionRow = {
    userId: "u1", paddleCustomerId: "ctm_1", paddleSubscriptionId: "sub_1",
    status: "active", interval: "month", renewsAt: null, updatedAt: new Date("2026-12-19T10:00:00Z"),
  };
  it("blocks a different subscription from a different customer over a live one", () => {
    expect(canReplaceByUser(row, { paddleSubscriptionId: "sub_2", paddleCustomerId: "ctm_2" })).toBe(false);
  });
  it.each(["past_due", "paused", "trialing"])("treats %s as live and blocks takeover", (status) => {
    expect(canReplaceByUser({ ...row, status }, { paddleSubscriptionId: "sub_2", paddleCustomerId: "ctm_2" })).toBe(false);
  });
  it("allows the same customer, a canceled row, or the same subscription", () => {
    expect(canReplaceByUser(row, { paddleSubscriptionId: "sub_2", paddleCustomerId: "ctm_1" })).toBe(true);
    expect(canReplaceByUser({ ...row, status: "canceled" }, { paddleSubscriptionId: "sub_2", paddleCustomerId: "ctm_2" })).toBe(true);
    expect(canReplaceByUser(row, { paddleSubscriptionId: "sub_1", paddleCustomerId: "ctm_2" })).toBe(true);
  });
});
