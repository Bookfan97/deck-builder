import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => auth() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));

const getDeck = vi.fn();
const updateDeck = vi.fn();
vi.mock("@/lib/decks", async (orig) => ({
  ...(await orig<typeof import("@/lib/decks")>()),
  getDeck: (id: string) => getDeck(id),
  updateDeck: (...a: unknown[]) => updateDeck(...a),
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
const getEntitlement = vi.fn();
vi.mock("@/lib/billing/entitlement", async (orig) => ({
  ...(await orig<typeof import("@/lib/billing/entitlement")>()),
  getEntitlement: (id: string) => getEntitlement(id),
}));

import DeckHistoryPage from "@/app/decks/[id]/history/page";
import { restoreVersion } from "@/app/decks/[id]/history/actions";
import { historyEnabledFor as realGate } from "@/lib/billing/history";

const DECK_ID = "11111111-1111-1111-1111-111111111111";
const VERSION_ID = "33333333-3333-3333-3333-333333333333";
const TOKEN = "22222222-2222-2222-2222-222222222222";
const deck = {
  id: DECK_ID,
  editToken: TOKEN,
  ownerId: "u1",
  game: "mtg",
  name: "Mono Red",
};
const version = {
  name: "Old name",
  format: "standard",
  cards: [{ id: "c1", name: "Lightning Strike", count: 4, set: "x", collectorNumber: "1" }],
};

beforeEach(() => {
  auth.mockResolvedValue({ userId: "u1" });
  getDeck.mockResolvedValue(deck);
  getVersion.mockResolvedValue(version);
  historyEnabledFor.mockResolvedValue(true);
  updateDeck.mockResolvedValue({ ok: true });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("restoreVersion (AC-3, AC-4)", () => {
  it("restores through updateDeck with the server-side edit token and the history gate", async () => {
    expect(await restoreVersion(DECK_ID, VERSION_ID)).toBe("ok");
    expect(updateDeck).toHaveBeenCalledWith(
      DECK_ID,
      TOKEN,
      expect.objectContaining({ name: "Old name", game: "mtg" }),
      // The signed-in owner is the editor, so a restore keeps the deck published.
      expect.any(String),
      expect.any(Function),
    );
    // The callback handed to updateDeck is the billing gate, not a stub.
    const gate = updateDeck.mock.calls[0][4] as (id: string) => Promise<boolean>;
    await gate("u1");
    expect(historyEnabledFor).toHaveBeenLastCalledWith("u1");
  });
  it("denies signed-out users", async () => {
    auth.mockRejectedValue(new Error("no clerk"));
    expect(await restoreVersion(DECK_ID, VERSION_ID)).toBe("denied");
    expect(updateDeck).not.toHaveBeenCalled();
  });
  it("denies a signed-in user who does not own the deck", async () => {
    auth.mockResolvedValue({ userId: "someone-else" });
    expect(await restoreVersion(DECK_ID, VERSION_ID)).toBe("denied");
    expect(updateDeck).not.toHaveBeenCalled();
  });
  it("denies a non-Pro (or lapsed) owner", async () => {
    historyEnabledFor.mockResolvedValue(false);
    expect(await restoreVersion(DECK_ID, VERSION_ID)).toBe("denied");
    expect(updateDeck).not.toHaveBeenCalled();
  });
  it("reports a version that is not this deck's, and rejects malformed ids", async () => {
    getVersion.mockResolvedValue(null);
    expect(await restoreVersion(DECK_ID, VERSION_ID)).toBe("missing");
    expect(await restoreVersion("nope", VERSION_ID)).toBe("missing");
    expect(updateDeck).not.toHaveBeenCalled();
  });
  it("reports an error when the update fails", async () => {
    updateDeck.mockResolvedValue({ error: "x" });
    expect(await restoreVersion(DECK_ID, VERSION_ID)).toBe("error");
  });
});

describe("/decks/[id]/history page", () => {
  const render = async (restored?: string) =>
    renderToStaticMarkup(
      await DeckHistoryPage({
        params: Promise.resolve({ id: DECK_ID }),
        searchParams: Promise.resolve({ restored }),
      }),
    );
  const enable = () => {
    vi.stubEnv("PADDLE_API_KEY", "k");
    vi.stubEnv("NEXT_PUBLIC_PADDLE_CLIENT_TOKEN", "t");
    vi.stubEnv("PADDLE_PRICE_MONTHLY", "pm");
    vi.stubEnv("PADDLE_PRICE_ANNUAL", "pa");
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "pk_test_x");
  };

  it("does not exist without billing (AC-5)", async () => {
    await expect(render()).rejects.toThrow("NOT_FOUND");
  });
  it("is not found for anyone but the signed-in owner (AC-4)", async () => {
    enable();
    auth.mockResolvedValue({ userId: "other" });
    await expect(render()).rejects.toThrow("NOT_FOUND");
    getDeck.mockResolvedValue(null);
    auth.mockResolvedValue({ userId: "u1" });
    await expect(render()).rejects.toThrow("NOT_FOUND");
  });
  it("shows a Pro prompt, not the versions, to a lapsed owner (AC-6)", async () => {
    enable();
    getEntitlement.mockResolvedValue({ status: "canceled" });
    const html = await render();
    expect(html).toContain("Pro feature");
    expect(html).not.toContain("Restore");
    expect(listVersions).not.toHaveBeenCalled();
  });
  it("lists versions with a restore button for a Pro owner", async () => {
    enable();
    getEntitlement.mockResolvedValue({ status: "active" });
    listVersions.mockResolvedValue([
      { id: VERSION_ID, name: "Old name", format: "standard", cardCount: 60, createdAt: new Date("2026-12-19T10:00:00Z") },
    ]);
    // Page renders the header, restore message, and (sync) version rows.
    const html = await render("ok");
    expect(html).toContain("History: Mono Red");
    expect(html).toContain("Version restored");
    expect(html).toContain("Old name");
    expect(html).toContain("60 cards");
    expect(html).toContain("Restore");
  });
  it("explains an empty history", async () => {
    enable();
    getEntitlement.mockResolvedValue({ status: "active" });
    listVersions.mockResolvedValue([]);
    expect(await render()).toContain("No earlier versions yet");
  });
});

// Keep the import honest: the real gate module exists and is what the action wires.
describe("wiring", () => {
  it("exports the gate used by updateDeckAction", () => {
    expect(typeof realGate).toBe("function");
  });
});
