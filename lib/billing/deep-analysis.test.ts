import { afterEach, describe, expect, it, vi } from "vitest";

const getEntitlement = vi.fn();
vi.mock("./entitlement", async (orig) => ({
  ...(await orig<typeof import("./entitlement")>()),
  getEntitlement: (id: string) => getEntitlement(id),
}));

import { deepAnalysisEnabledFor } from "./deep-analysis";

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

describe("deepAnalysisEnabledFor (NDA-308, strategy §4)", () => {
  it("is off, with no lookup, when billing is not configured", async () => {
    expect(await deepAnalysisEnabledFor("u1")).toBe(false);
    expect(getEntitlement).not.toHaveBeenCalled();
  });

  it("is off, with no lookup, for a signed-out viewer", async () => {
    enableBilling();
    expect(await deepAnalysisEnabledFor(null)).toBe(false);
    expect(getEntitlement).not.toHaveBeenCalled();
  });

  it("is on only for an active subscription", async () => {
    enableBilling();
    getEntitlement.mockResolvedValue({ status: "active" });
    expect(await deepAnalysisEnabledFor("u1")).toBe(true);
  });

  it("is off for free, lapsed and past_due accounts", async () => {
    enableBilling();
    for (const row of [null, { status: "canceled" }, { status: "past_due" }]) {
      getEntitlement.mockResolvedValue(row);
      expect(await deepAnalysisEnabledFor("u1")).toBe(false);
    }
  });

  it("fails closed when the lookup throws", async () => {
    enableBilling();
    getEntitlement.mockRejectedValue(new Error("db down"));
    expect(await deepAnalysisEnabledFor("u1")).toBe(false);
  });
});
