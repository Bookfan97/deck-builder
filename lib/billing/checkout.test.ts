import { describe, expect, it, vi } from "vitest";
import { billingConfig, billingHidden, createCheckout, parseInterval, type BillingConfig } from "./checkout";

const FULL = {
  PADDLE_API_KEY: "key",
  NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: "test_token",
  PADDLE_PRICE_MONTHLY: "pri_month",
  PADDLE_PRICE_ANNUAL: "pri_year",
};
const CONFIG = billingConfig(FULL) as BillingConfig;

describe("billingConfig (AC-4 env gating)", () => {
  it("is null unless every piece is present", () => {
    expect(billingConfig({})).toBeNull();
    for (const k of Object.keys(FULL)) {
      expect(billingConfig({ ...FULL, [k]: undefined })).toBeNull();
      expect(billingConfig({ ...FULL, [k]: "" })).toBeNull();
    }
  });
  it("defaults to sandbox; only an explicit production flag charges for real", () => {
    expect(billingConfig(FULL)?.environment).toBe("sandbox");
    expect(billingConfig({ ...FULL, NEXT_PUBLIC_PADDLE_ENV: "production" })?.environment).toBe("production");
    expect(billingConfig({ ...FULL, NEXT_PUBLIC_PADDLE_ENV: "prod" })?.environment).toBe("sandbox");
  });
});

describe("sandbox billing on the live site", () => {
  const live = { ...FULL, VERCEL_ENV: "production" };

  it("is hidden unless Paddle is explicitly live", () => {
    for (const paddleEnv of [undefined, "sandbox", "prod"]) {
      const env = { ...live, NEXT_PUBLIC_PADDLE_ENV: paddleEnv };
      expect(billingHidden(env)).toBe(true);
      expect(billingConfig(env)).toBeNull();
    }
    expect(billingConfig({ ...live, NEXT_PUBLIC_PADDLE_ENV: "production" })?.environment).toBe("production");
  });

  it("stays available in previews and local runs", () => {
    for (const vercelEnv of ["preview", "development", undefined]) {
      const env = { ...FULL, VERCEL_ENV: vercelEnv };
      expect(billingHidden(env)).toBe(false);
      expect(billingConfig(env)?.environment).toBe("sandbox");
    }
  });
});

describe("createCheckout (AC-5)", () => {
  const base = { interval: "month", config: CONFIG, alreadyPro: false };

  it("refuses when billing is unconfigured, without calling Paddle", async () => {
    const createTransaction = vi.fn();
    expect(await createCheckout({ ...base, userId: "u1", config: null, createTransaction })).toEqual({ error: "unavailable" });
    expect(createTransaction).not.toHaveBeenCalled();
  });

  it("requires sign-in", async () => {
    const createTransaction = vi.fn();
    expect(await createCheckout({ ...base, userId: null, createTransaction })).toEqual({ error: "signin" });
    expect(createTransaction).not.toHaveBeenCalled();
  });

  it("rejects an unknown interval", async () => {
    const createTransaction = vi.fn();
    for (const interval of ["week", "", null, undefined, 1, { a: 1 }]) {
      expect(await createCheckout({ ...base, interval, userId: "u1", createTransaction })).toEqual({ error: "invalid" });
    }
    expect(createTransaction).not.toHaveBeenCalled();
  });

  it("does not sell a second subscription to a Pro user", async () => {
    const createTransaction = vi.fn();
    expect(await createCheckout({ ...base, userId: "u1", alreadyPro: true, createTransaction })).toEqual({ error: "already_pro" });
    expect(createTransaction).not.toHaveBeenCalled();
  });

  it("attributes the transaction to the session user and the chosen price", async () => {
    const createTransaction = vi.fn(async () => ({ id: "txn_1" }));
    expect(await createCheckout({ ...base, userId: "user_abc", interval: "year", createTransaction })).toEqual({ transactionId: "txn_1" });
    expect(createTransaction).toHaveBeenCalledWith({ priceId: "pri_year", userId: "user_abc" });
  });

  it("maps a Paddle failure to a generic error", async () => {
    const createTransaction = async () => {
      throw new Error("paddle 500 with secrets");
    };
    expect(await createCheckout({ ...base, userId: "u1", createTransaction })).toEqual({ error: "failed" });
  });
});

describe("parseInterval", () => {
  it("accepts only month and year", () => {
    expect(parseInterval("month")).toBe("month");
    expect(parseInterval("year")).toBe("year");
    expect(parseInterval("MONTH")).toBeNull();
  });
});
