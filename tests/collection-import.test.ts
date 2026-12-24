import { afterEach, describe, expect, it, vi } from "vitest";
const auth = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => auth() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
const getEntitlement = vi.fn();
vi.mock("@/lib/billing/entitlement", async (orig) => ({
  ...(await orig<typeof import("@/lib/billing/entitlement")>()),
  getEntitlement: (id: string) => getEntitlement(id),
}));
const insertValues = vi.fn();
vi.mock("@/db", () => ({
  getDb: () => ({
    insert: () => ({ values: (v: unknown) => (insertValues(v), { onConflictDoUpdate: insertValues }) }),
  }),
}));
import { importCollectionAction } from "@/app/collection/actions";

const row = { name: "Lightning Bolt", setCode: "lea", collectorNumber: "161", quantity: 4 };
const BILLING = {
  PADDLE_API_KEY: "k",
  NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: "t",
  PADDLE_PRICE_MONTHLY: "pm",
  PADDLE_PRICE_ANNUAL: "pa",
};
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
describe("importCollectionAction gate (NDA-319)", () => {
  it("rejects a free account with an upgrade status; nothing is written", async () => {
    Object.entries(BILLING).forEach(([k, v]) => vi.stubEnv(k, v));
    auth.mockResolvedValue({ userId: "u1" });
    getEntitlement.mockResolvedValue(null);
    const res = await importCollectionAction([row]);
    expect(res).toMatchObject({ upgrade: true });
    expect("error" in res && res.error).toMatch(/Pro feature/);
    expect(insertValues).not.toHaveBeenCalled();
  });
  it("rejects a signed-out caller", async () => {
    auth.mockResolvedValue({ userId: null });
    const res = await importCollectionAction([row]);
    expect(res).toMatchObject({ error: expect.stringMatching(/Sign in/) });
    expect(insertValues).not.toHaveBeenCalled();
  });
  it("imports for an active Pro account", async () => {
    Object.entries(BILLING).forEach(([k, v]) => vi.stubEnv(k, v));
    auth.mockResolvedValue({ userId: "u1" });
    getEntitlement.mockResolvedValue({ status: "active" });
    const res = await importCollectionAction([row]);
    expect(res).toEqual({ ok: true, imported: 1 });
    expect(insertValues).toHaveBeenCalledTimes(2); // values() + onConflictDoUpdate()
  });
  it("fails closed without billing env even for a signed-in user", async () => {
    auth.mockResolvedValue({ userId: "u1" });
    const res = await importCollectionAction([row]);
    expect(res).toMatchObject({ upgrade: true });
    expect(insertValues).not.toHaveBeenCalled();
  });
  it("re-validates rows at the action (client input is not trusted)", async () => {
    Object.entries(BILLING).forEach(([k, v]) => vi.stubEnv(k, v));
    auth.mockResolvedValue({ userId: "u1" });
    getEntitlement.mockResolvedValue({ status: "active" });
    const res = await importCollectionAction([{ ...row, quantity: -5 }]);
    expect(res).toMatchObject({ error: expect.stringMatching(/whole number/) });
    expect(insertValues).not.toHaveBeenCalled();
  });
});
