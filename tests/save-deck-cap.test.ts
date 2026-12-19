import { afterEach, describe, expect, it, vi } from "vitest";

const auth = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => auth() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
const saveDeck = vi.fn(async () => ({ id: "d1", editToken: "t1" }));
const saveDeckWithinCap = vi.fn();
vi.mock("@/lib/decks", async (orig) => ({
  ...(await orig<typeof import("@/lib/decks")>()),
  saveDeck: (...a: unknown[]) => saveDeck(...(a as [])),
  saveDeckWithinCap: (...a: unknown[]) => saveDeckWithinCap(...(a as [])),
}));
const deckCapFor = vi.fn();
vi.mock("@/lib/billing/cap", async (orig) => ({
  ...(await orig<typeof import("@/lib/billing/cap")>()),
  deckCapFor: (id: string) => deckCapFor(id),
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
  it("stops a capped account with an upgrade status; the DB-level guard wrote nothing", async () => {
    auth.mockResolvedValue({ userId: "u1" });
    deckCapFor.mockResolvedValue(5);
    saveDeckWithinCap.mockResolvedValue(null);
    const res = await saveDeckAction(deck);
    expect(res).toMatchObject({ upgrade: true });
    expect("error" in res && res.error).toMatch(/Upgrade to Pro/);
    expect(saveDeckWithinCap).toHaveBeenCalledWith(expect.anything(), "u1", 5);
    expect(saveDeck).not.toHaveBeenCalled();
  });
  it("saves under the cap through the guarded insert", async () => {
    auth.mockResolvedValue({ userId: "u1" });
    deckCapFor.mockResolvedValue(5);
    saveDeckWithinCap.mockResolvedValue({ id: "d2", editToken: "t2" });
    expect(await saveDeckAction(deck)).toEqual({ id: "d2", editToken: "t2" });
    expect(saveDeck).not.toHaveBeenCalled();
  });
  it("Pro / billing-off accounts (no cap) use the plain save", async () => {
    auth.mockResolvedValue({ userId: "u1" });
    deckCapFor.mockResolvedValue(null);
    expect(await saveDeckAction(deck)).toEqual({ id: "d1", editToken: "t1" });
    expect(saveDeck).toHaveBeenCalledWith(expect.anything(), "u1");
    expect(saveDeckWithinCap).not.toHaveBeenCalled();
  });
  it("signed-out share-link saves are never capped", async () => {
    auth.mockRejectedValue(new Error("no clerk"));
    expect(await saveDeckAction(deck)).toEqual({ id: "d1", editToken: "t1" });
    expect(deckCapFor).not.toHaveBeenCalled();
    expect(saveDeckWithinCap).not.toHaveBeenCalled();
  });
});
