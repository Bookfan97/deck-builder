import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => auth() }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));

const getDeck = vi.fn();
vi.mock("@/lib/decks", async (orig) => ({
  ...(await orig<typeof import("@/lib/decks")>()),
  getDeck: (id: string) => getDeck(id),
}));
const getVersion = vi.fn();
const listVersions = vi.fn();
vi.mock("@/lib/history", async (orig) => ({
  ...(await orig<typeof import("@/lib/history")>()),
  getVersion: (...a: unknown[]) => getVersion(...a),
  listVersions: (...a: unknown[]) => listVersions(...a),
}));
const historyEnabledFor = vi.fn();
vi.mock("@/lib/billing/history", () => ({
  historyEnabledFor: (id: string) => historyEnabledFor(id),
}));

import DeckDiffPage from "@/app/decks/[id]/history/diff/page";
import { diffVersions, type VersionSnapshot } from "@/lib/diff";

const DECK_ID = "11111111-1111-1111-1111-111111111111";
const FROM_ID = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
const TO_ID = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
const deck = { id: DECK_ID, ownerId: "u1", game: "mtg", name: "Mono Red" };

// Two snapshots covering the AC's heart: card adds, removals, quantity
// changes, plus name and format changes between "my 2-0 and 3-1 lists".
const snap20: VersionSnapshot = {
  name: "Mono Red",
  format: "standard",
  cards: [
    { id: "c1", name: "Lightning Strike", count: 4 },
    { id: "c2", name: "Shock", count: 4 },
    { id: "c3", name: "Mountain", count: 20 },
    { id: "c4", name: "Goblin Guide", count: 4 },
  ],
};
const snap31: VersionSnapshot = {
  name: "Mono Red Aggro",
  format: "pioneer",
  cards: [
    { id: "c1", name: "Lightning Strike", count: 3 },
    { id: "c3", name: "Mountain", count: 20 },
    { id: "c4", name: "Goblin Guide", count: 4 },
    { id: "c5", name: "Monastery Swiftspear", count: 4 },
  ],
};

describe("diffVersions (NDA-361)", () => {
  const diff = diffVersions(snap20, snap31);

  it("reports added, removed and quantity-changed cards", () => {
    expect(diff.changes).toEqual([
      { id: "c1", name: "Lightning Strike", kind: "changed", fromCount: 4, toCount: 3 },
      { id: "c5", name: "Monastery Swiftspear", kind: "added", fromCount: 0, toCount: 4 },
      { id: "c2", name: "Shock", kind: "removed", fromCount: 4, toCount: 0 },
    ]);
    expect(diff.unchanged).toBe(2);
  });

  it("reports name and format changes", () => {
    expect(diff.name).toEqual({ from: "Mono Red", to: "Mono Red Aggro" });
    expect(diff.format).toEqual({ from: "standard", to: "pioneer" });
  });

  it("is symmetric-ish: reversing the snapshots flips add/remove", () => {
    const back = diffVersions(snap31, snap20);
    const kinds = Object.fromEntries(back.changes.map((c) => [c.id, c.kind]));
    expect(kinds).toEqual({ c5: "removed", c1: "changed", c2: "added" });
  });

  it("reports no changes for identical snapshots", () => {
    const same = diffVersions(snap20, { ...snap20, cards: [...snap20.cards] });
    expect(same.changes).toEqual([]);
    expect(same.name).toBeNull();
    expect(same.format).toBeNull();
    expect(same.unchanged).toBe(4);
  });

  it("sums repeated card ids in a snapshot", () => {
    const dup: VersionSnapshot = {
      name: "x",
      format: "standard",
      cards: [
        { id: "c1", name: "Mountain", count: 10 },
        { id: "c1", name: "Mountain", count: 10 },
      ],
    };
    const d = diffVersions(dup, { ...dup, cards: [{ id: "c1", name: "Mountain", count: 20 }] });
    expect(d.changes).toEqual([]);
    expect(d.unchanged).toBe(1);
  });
});

describe("/decks/[id]/history/diff page (NDA-361)", () => {
  const render = async (search: { from?: string; to?: string } = {}) =>
    renderToStaticMarkup(
      await DeckDiffPage({
        params: Promise.resolve({ id: DECK_ID }),
        searchParams: Promise.resolve(search),
      }),
    );
  const enable = () => {
    vi.stubEnv("PADDLE_API_KEY", "k");
    vi.stubEnv("NEXT_PUBLIC_PADDLE_CLIENT_TOKEN", "t");
    vi.stubEnv("PADDLE_PRICE_MONTHLY", "pm");
    vi.stubEnv("PADDLE_PRICE_ANNUAL", "pa");
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "pk_test_x");
  };
  const versions = [
    { id: TO_ID, name: "Newest", format: "standard", cardCount: 61, createdAt: new Date("2026-12-20T10:00:00Z") },
    { id: FROM_ID, name: "Older", format: "standard", cardCount: 60, createdAt: new Date("2026-12-19T10:00:00Z") },
  ];

  beforeEach(() => {
    auth.mockResolvedValue({ userId: "u1" });
    getDeck.mockResolvedValue(deck);
    historyEnabledFor.mockResolvedValue(true);
    listVersions.mockResolvedValue(versions);
    getVersion.mockImplementation((_deckId: string, vid: string) =>
      Promise.resolve(vid === FROM_ID ? snap20 : snap31),
    );
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("does not exist without billing", async () => {
    await expect(render()).rejects.toThrow("NOT_FOUND");
  });

  it("is not found for anyone but the signed-in owner", async () => {
    enable();
    auth.mockResolvedValue({ userId: "other" });
    await expect(render()).rejects.toThrow("NOT_FOUND");
  });

  it("fails closed: a free/lapsed owner gets the Pro prompt, no data path", async () => {
    enable();
    historyEnabledFor.mockResolvedValue(false);
    const html = await render();
    expect(html).toContain("Pro feature");
    expect(html).not.toContain("Lightning Strike");
    expect(getVersion).not.toHaveBeenCalled();
    expect(listVersions).not.toHaveBeenCalled();
  });

  it("renders the field-level diff for a Pro owner", async () => {
    enable();
    const html = await render({ from: FROM_ID, to: TO_ID });
    expect(html).toContain("Monastery Swiftspear");
    expect(html).toContain("Lightning Strike");
    expect(html).toContain("Shock");
    expect(html).toContain("Mono Red Aggro");
    expect(getVersion).toHaveBeenCalledWith(DECK_ID, FROM_ID);
    expect(getVersion).toHaveBeenCalledWith(DECK_ID, TO_ID);
  });

  it("defaults to the two most recent versions when no selection is given", async () => {
    enable();
    const html = await render();
    expect(getVersion).toHaveBeenCalledWith(DECK_ID, FROM_ID);
    expect(getVersion).toHaveBeenCalledWith(DECK_ID, TO_ID);
    expect(html).toContain("Monastery Swiftspear");
  });

  it("rejects malformed version ids as missing, without querying", async () => {
    enable();
    const html = await render({ from: "nope", to: TO_ID });
    expect(html).toContain("no longer exists");
    expect(getVersion).not.toHaveBeenCalled();
    getVersion.mockClear();
    const html2 = await render({ from: "nope", to: "also-nope" });
    expect(getVersion).not.toHaveBeenCalled();
    expect(html2).toContain("no longer exists");
  });

  it("says when a version no longer exists", async () => {
    enable();
    getVersion.mockResolvedValue(null);
    const html = await render({ from: FROM_ID, to: TO_ID });
    expect(html).toContain("no longer exists");
  });

  it("explains an empty history", async () => {
    enable();
    listVersions.mockResolvedValue([]);
    expect(await render()).toContain("At least two versions");
  });
});
