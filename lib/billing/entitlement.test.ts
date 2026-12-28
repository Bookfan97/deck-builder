import { describe, expect, it } from "vitest";
import { grantsPaidAccess, isPro } from "./entitlement";

describe("Paddle access", () => {
  it.each(["active", "trialing"])("keeps %s access during scheduled cancellation", (status) => {
    const subscription = { status, scheduledChangeAction: "cancel" };
    expect(grantsPaidAccess(subscription)).toBe(true);
    expect(isPro({ ...subscription, tier: "Starter" })).toBe(false);
    expect(isPro({ ...subscription, tier: "Pro" })).toBe(true);
    expect(isPro({ ...subscription, tier: "Advanced" })).toBe(true);
    expect(isPro({ ...subscription, tier: null })).toBe(false);
  });

  it.each(["canceled", "paused", "past_due", "unknown"])("denies access when %s", (status) => {
    expect(grantsPaidAccess({ status })).toBe(false);
    expect(isPro({ status, tier: "Pro" })).toBe(false);
  });
});
