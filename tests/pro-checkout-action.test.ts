import { afterEach, describe, expect, it, vi } from "vitest";

// The action is the trust boundary: user id comes from the session, never the
// client. Clerk, the entitlement DB and the Paddle call are all faked.
const auth = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => auth() }));
vi.mock("@/lib/billing/entitlement", async (orig) => ({
  ...(await orig<typeof import("@/lib/billing/entitlement")>()),
  getEntitlement: vi.fn(async () => null),
}));
const create = vi.fn(async () => ({ id: "txn_9" }));
vi.mock("@/lib/billing/checkout", async (orig) => ({
  ...(await orig<typeof import("@/lib/billing/checkout")>()),
  paddleTransactionCreator: () => create,
}));

import { startCheckoutAction } from "@/app/pro/actions";

const ENV = {
  PADDLE_API_KEY: "k",
  NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: "t",
  PADDLE_PRICE_MONTHLY: "pri_m",
  PADDLE_PRICE_ANNUAL: "pri_y",
};
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("startCheckoutAction", () => {
  it("is dormant without Paddle env", async () => {
    auth.mockResolvedValue({ userId: "u1" });
    expect(await startCheckoutAction("month")).toEqual({ error: "unavailable" });
    expect(create).not.toHaveBeenCalled();
  });

  it("treats a missing Clerk install (auth() throws) as signed out", async () => {
    for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
    auth.mockRejectedValue(new Error("no clerk"));
    expect(await startCheckoutAction("month")).toEqual({ error: "signin" });
    expect(create).not.toHaveBeenCalled();
  });

  it("uses the session user id for custom_data, ignoring anything else", async () => {
    for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
    auth.mockResolvedValue({ userId: "session_user" });
    // A client trying to smuggle a user id as the argument is just an invalid interval.
    expect(await startCheckoutAction({ interval: "month", userId: "victim" })).toEqual({ error: "invalid" });
    expect(await startCheckoutAction("year")).toEqual({ transactionId: "txn_9" });
    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith({ priceId: "pri_y", userId: "session_user" });
  });
});
