import { afterEach, describe, expect, it, vi } from "vitest";

const auth = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => auth() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
const saveDeck = vi.fn(async () => ({ id: "d1", editToken: "t1" }));
vi.mock("@/lib/decks", async (orig) => ({
  ...(await orig<typeof import("@/lib/decks")>()),
  saveDeck: (...a: unknown[]) => saveDeck(...(a as [])),
}));
const isAtDeckCap = vi.fn();
vi.mock("@/lib/billing/cap", async (orig) => ({
  ...(await orig<typeof import("@/lib/billing/cap")>()),
  isAtDeckCap: (id: string) => isAtDeckCap(id),
}));

import { saveDeckAction } from "@/app/decks/new/actions";

const deck = {
  name: "Mono Red",
  game: "mtg",
  format: "standard",
  cards: [{ id: "c1", name: "Lightning Strike", count: 4, set: "x", collectorNumber: "1" }],
};
afterEach(() => vi.clearAllMocks());

describe("saveDeckAction cap (AC-3)", () => {
  it("stops a capped account server-side with an upgrade status, without saving", async () => {
    auth.mockResolvedValue({ userId: "u1" });
    isAtDeckCap.mockResolvedValue(true);
    const res = await saveDeckAction(deck);
    expect(res).toMatchObject({ upgrade: true });
    expect("error" in res && res.error).toMatch(/Upgrade to Pro/);
    expect(saveDeck).not.toHaveBeenCalled();
  });
  it("saves normally under the cap, owned by the session user", async () => {
    auth.mockResolvedValue({ userId: "u1" });
    isAtDeckCap.mockResolvedValue(false);
    expect(await saveDeckAction(deck)).toEqual({ id: "d1", editToken: "t1" });
    expect(saveDeck).toHaveBeenCalledWith(expect.anything(), "u1");
  });
  it("signed-out share-link saves are never capped", async () => {
    auth.mockRejectedValue(new Error("no clerk"));
    expect(await saveDeckAction(deck)).toEqual({ id: "d1", editToken: "t1" });
    expect(isAtDeckCap).not.toHaveBeenCalled();
  });
  it("fails open if the cap check throws", async () => {
    auth.mockResolvedValue({ userId: "u1" });
    isAtDeckCap.mockRejectedValue(new Error("db"));
    expect(await saveDeckAction(deck)).toEqual({ id: "d1", editToken: "t1" });
  });
});
