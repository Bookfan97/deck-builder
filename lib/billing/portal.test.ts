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
  // Defense in depth (QA report 2026-12-25): the URL comes from Paddle's
  // response, never from request input, but a redirected or compromised
  // response must not become an open redirect on our button.
  it.each([
    "https://evil.example.com/portal",
    "http://customer-portal.paddle.com/x",
    "https://customer-portal.paddle.com.evil.example.com/x",
    "https://evilcustomer-portal.paddle.com.example.com/x",
    "not a url",
  ])("rejects a non-Paddle portal origin: %s", async (url) => {
    const createSession = vi.fn(async () => url);
    expect(await portalUrlFor({ userId: "u1", row, createSession })).toEqual({
      error: "failed",
    });
  });
  it("keeps any https subdomain of paddle.com", async () => {
    const createSession = vi.fn(async () => "https://customer-portal.paddle.com/x");
    expect(await portalUrlFor({ userId: "u1", row, createSession })).toEqual({
      url: "https://customer-portal.paddle.com/x",
    });
  });
});

describe("isAdFree", () => {
  it("follows Pro exactly", () => {
    expect(isAdFree({ status: "active" })).toBe(true);
    expect(isAdFree({ status: "canceled" })).toBe(false);
    expect(isAdFree(null)).toBe(false);
  });
});
