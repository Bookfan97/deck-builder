import { afterEach, describe, expect, it, vi } from "vitest";
const getEntitlement = vi.fn();
vi.mock("./entitlement", async (orig) => ({
  ...(await orig<typeof import("./entitlement")>()),
  getEntitlement: (id: string) => getEntitlement(id),
}));
import { collectionEnabledFor } from "./collection";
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
describe("collectionEnabledFor (NDA-319: born inside Pro, fail-closed)", () => {
  it("is off, with no lookup, when billing is not configured", async () => {
    expect(await collectionEnabledFor("u1")).toBe(false);
    expect(getEntitlement).not.toHaveBeenCalled();
  });
  it("allows an active Pro subscription", async () => {
    enableBilling();
    getEntitlement.mockResolvedValue({ status: "active" });
    expect(await collectionEnabledFor("u1")).toBe(true);
  });
  it("rejects free, lapsed and past_due accounts", async () => {
    enableBilling();
    for (const row of [null, { status: "canceled" }, { status: "past_due" }]) {
      getEntitlement.mockResolvedValue(row);
      expect(await collectionEnabledFor("u1")).toBe(false);
    }
  });
  it("fails closed when the entitlement lookup throws", async () => {
    enableBilling();
    getEntitlement.mockRejectedValue(new Error("db down"));
    expect(await collectionEnabledFor("u1")).toBe(false);
  });
});
