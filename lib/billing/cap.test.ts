import { afterEach, describe, expect, it, vi } from "vitest";

const getEntitlement = vi.fn();
const countDecksByOwner = vi.fn();
vi.mock("./entitlement", async (orig) => ({
  ...(await orig<typeof import("./entitlement")>()),
  getEntitlement: (id: string) => getEntitlement(id),
}));
vi.mock("@/lib/decks", () => ({ countDecksByOwner: (id: string) => countDecksByOwner(id) }));

import { FREE_DECK_CAP, deckCapFor, isAtDeckCap, wouldExceedCap } from "./cap";

const BILLING = {
  PADDLE_API_KEY: "k",
  NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: "t",
  PADDLE_PRICE_MONTHLY: "pm",
  PADDLE_PRICE_ANNUAL: "pa",
};
const enableBilling = () => Object.entries(BILLING).forEach(([k, v]) => vi.stubEnv(k, v));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("wouldExceedCap (cap counting)", () => {
  it("allows up to the cap and stops the next one", () => {
    expect(FREE_DECK_CAP).toBe(5);
    expect(wouldExceedCap(0, 5)).toBe(false);
    expect(wouldExceedCap(4, 5)).toBe(false); // saving the 5th is fine
    expect(wouldExceedCap(5, 5)).toBe(true); // the 6th is stopped
    expect(wouldExceedCap(99, null)).toBe(false);
  });
});

describe("deckCapFor (gate branching, AC-3/AC-4)", () => {
  it("is unlimited when billing is not configured", async () => {
    expect(await deckCapFor("u1")).toBeNull();
    expect(getEntitlement).not.toHaveBeenCalled();
  });
  it("caps a free user", async () => {
    enableBilling();
    getEntitlement.mockResolvedValue(null);
    expect(await deckCapFor("u1")).toBe(5);
  });
  it("is unlimited for Pro, but not for past_due or canceled", async () => {
    enableBilling();
    getEntitlement.mockResolvedValueOnce({ status: "active" });
    expect(await deckCapFor("u1")).toBeNull();
    getEntitlement.mockResolvedValueOnce({ status: "past_due" });
    expect(await deckCapFor("u1")).toBe(5);
    getEntitlement.mockResolvedValueOnce({ status: "canceled" });
    expect(await deckCapFor("u1")).toBe(5);
  });
  it("fails open when the entitlement lookup errors", async () => {
    enableBilling();
    getEntitlement.mockRejectedValue(new Error("db down"));
    expect(await deckCapFor("u1")).toBeNull();
  });
});

describe("isAtDeckCap", () => {
  it("stops a free user's 6th deck, never a Pro user's", async () => {
    enableBilling();
    countDecksByOwner.mockResolvedValue(5);
    getEntitlement.mockResolvedValue(null);
    expect(await isAtDeckCap("u1")).toBe(true);
    getEntitlement.mockResolvedValue({ status: "active" });
    expect(await isAtDeckCap("u1")).toBe(false);
  });
  it("lets a free user with 4 decks save the 5th", async () => {
    enableBilling();
    countDecksByOwner.mockResolvedValue(4);
    getEntitlement.mockResolvedValue(null);
    expect(await isAtDeckCap("u1")).toBe(false);
  });
  it("never counts when unlimited", async () => {
    expect(await isAtDeckCap("u1")).toBe(false);
    expect(countDecksByOwner).not.toHaveBeenCalled();
  });
});
