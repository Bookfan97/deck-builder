import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The deck view's free/Pro split (NDA-308, strategy §4): curve/balance always
// renders, deep analysis only for a Pro viewer when billing is configured.

const auth = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => auth() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));
vi.mock("next/headers", () => ({
  headers: async () => ({ get: () => null }),
}));

const getDeck = vi.fn();
vi.mock("@/lib/decks", async (orig) => ({
  ...(await orig<typeof import("@/lib/decks")>()),
  getDeck: (id: string) => getDeck(id),
}));

const getEntitlement = vi.fn();
vi.mock("@/lib/billing/entitlement", async (orig) => ({
  ...(await orig<typeof import("@/lib/billing/entitlement")>()),
  getEntitlement: (id: string) => getEntitlement(id),
}));

const historyEnabledFor = vi.fn();
vi.mock("@/lib/billing/history", () => ({
  historyEnabledFor: (id: string) => historyEnabledFor(id),
}));

vi.mock("@/lib/pricing", () => ({
  getDeckPrices: async () => ({ prices: new Map(), fetchedAt: "2026-12-24" }),
  summarizeDeckPrices: () => ({ text: "Price unavailable", pricedCount: 0 }),
  formatPricesAsOf: () => "Prices as of Dec 24, 2026",
}));

vi.mock("@/components/share-buttons", () => ({ ShareButtons: () => "SHARE" }));
vi.mock("@/components/export-buttons", () => ({ ExportButtons: () => "EXPORT" }));
vi.mock("@/components/clerk-slots", () => ({ PublishControlsSlot: () => null }));
vi.mock("@/app/decks/new/actions", () => ({ claimDeckAction: vi.fn() }));

import DeckPage from "@/app/decks/[id]/page";

const DECK_ID = "11111111-1111-1111-1111-111111111111";
const deck = {
  id: DECK_ID,
  editToken: "22222222-2222-2222-2222-222222222222",
  ownerId: null,
  game: "mtg",
  format: "standard",
  name: "Test Deck",
  cardCount: 60,
  cards: [
    { id: "c1", name: "Llanowar Elves", count: 4, subtitle: "Creature — Elf Druid", cmc: 1 },
    { id: "c2", name: "Grizzly Bears", count: 4, subtitle: "Creature — Bear", cmc: 2 },
    { id: "c3", name: "Air Elemental", count: 8, subtitle: "Creature — Elemental", cmc: 4 },
    { id: "c4", name: "Colossal Dreadmaw", count: 4, subtitle: "Creature — Dinosaur", cmc: 6 },
    { id: "c5", name: "Forest", count: 40, subtitle: "Basic Land", cmc: 0 },
  ],
};

const render = async () =>
  renderToStaticMarkup(
    await DeckPage({
      params: Promise.resolve({ id: DECK_ID }),
      searchParams: Promise.resolve({}),
    }),
  );

const enableBilling = () => {
  vi.stubEnv("PADDLE_API_KEY", "k");
  vi.stubEnv("NEXT_PUBLIC_PADDLE_CLIENT_TOKEN", "t");
  vi.stubEnv("PADDLE_PRICE_MONTHLY", "pm");
  vi.stubEnv("PADDLE_PRICE_ANNUAL", "pa");
  vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "pk_test_x");
};

beforeEach(() => {
  auth.mockResolvedValue({ userId: "u1" });
  getDeck.mockResolvedValue(deck);
  historyEnabledFor.mockResolvedValue(false);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("deck view free/Pro split (NDA-308)", () => {
  it("without billing: free curve/balance only — no deep panel, no upsell", async () => {
    const html = await render();
    // The free part (strategy §4) always renders.
    expect(html).toContain("Mana curve");
    expect(html).toContain("Balance");
    // Dormant: neither the Pro panel nor an upgrade prompt exists.
    expect(html).not.toContain("Deep analysis");
    expect(html).not.toContain("is a Pro feature");
  });

  it("billing on, free viewer: free analysis plus upsell, deep parts hidden", async () => {
    enableBilling();
    getEntitlement.mockResolvedValue(null);
    const html = await render();
    expect(html).toContain("Mana curve");
    expect(html).toContain("is a Pro feature");
    expect(html).toContain("See Pro");
    expect(html).not.toContain("Meta comparison");
    expect(html).not.toContain("Win condition");
    expect(html).not.toContain("Curve health");
  });

  it("billing on, Pro viewer: full deep panel renders", async () => {
    enableBilling();
    getEntitlement.mockResolvedValue({ status: "active" });
    const html = await render();
    // Free part still there.
    expect(html).toContain("Mana curve");
    // Deep parts present.
    expect(html).toContain("Deep analysis");
    expect(html).toContain("Meta comparison");
    expect(html).toContain("Win condition");
    expect(html).toContain("Curve health");
    expect(html).toContain("Snapshot 2026-12-24");
    expect(html).not.toContain("is a Pro feature");
  });

  it("billing on, lapsed viewer: upsell, not the panel", async () => {
    enableBilling();
    getEntitlement.mockResolvedValue({ status: "canceled" });
    const html = await render();
    expect(html).toContain("is a Pro feature");
    expect(html).not.toContain("Meta comparison");
  });
});
