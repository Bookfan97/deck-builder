import { describe, expect, it, vi } from "vitest";
import { isAdFree } from "./entitlement";
import { portalUrlFor } from "./portal";

const row = { userId: "u1", paddleCustomerId: "ctm_1", paddleSubscriptionId: "sub_1" };

describe("portalUrlFor (AC-6: link to Paddle's page only)", () => {
  it("requires sign-in and a subscription", async () => {
    const createSession = vi.fn();
    expect(await portalUrlFor({ userId: null, row, createSession })).toEqual({ error: "signin" });
    expect(await portalUrlFor({ userId: "u1", row: null, createSession })).toEqual({ error: "no_subscription" });
    expect(createSession).not.toHaveBeenCalled();
  });
  it("never opens a portal for someone else's row", async () => {
    const createSession = vi.fn();
    expect(await portalUrlFor({ userId: "u2", row, createSession })).toEqual({ error: "no_subscription" });
    expect(createSession).not.toHaveBeenCalled();
  });
  it("returns the hosted URL for the caller's own customer and subscription", async () => {
    const createSession = vi.fn(async () => "https://customer-portal.paddle.com/x");
    expect(await portalUrlFor({ userId: "u1", row, createSession })).toEqual({ url: "https://customer-portal.paddle.com/x" });
    expect(createSession).toHaveBeenCalledWith("ctm_1", ["sub_1"]);
  });
  it("maps a Paddle failure to a generic error", async () => {
    const createSession = async () => {
      throw new Error("boom");
    };
    expect(await portalUrlFor({ userId: "u1", row, createSession })).toEqual({ error: "failed" });
  });
});

describe("isAdFree", () => {
  it("follows Pro exactly", () => {
    expect(isAdFree({ status: "active" })).toBe(true);
    expect(isAdFree({ status: "canceled" })).toBe(false);
    expect(isAdFree(null)).toBe(false);
  });
});
