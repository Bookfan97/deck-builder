// Community directory pagination (NDA-391): visible controls with correct
// counts. Real data can't paginate in E2E (only 2 published decks exist and
// publishing needs Clerk), so the page render is asserted here with mocked
// counts — createElement-free because the page is an async server component.
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const listMock = vi.fn();
const countMock = vi.fn();
vi.mock("@/lib/decks", async (orig) => ({
  ...(await orig<typeof import("@/lib/decks")>()),
  listPublishedDecks: (...args: unknown[]) => listMock(...args),
  countPublishedDecks: (...args: unknown[]) => countMock(...args),
}));
const pricesMock = vi.fn();
vi.mock("@/lib/pricing", async (orig) => ({
  ...(await orig<typeof import("@/lib/pricing")>()),
  getDeckPrices: (...args: unknown[]) => pricesMock(...args),
}));

import CommunityPage from "@/app/decks/community/page";

const mkDeck = (i: number) => ({
  id: `00000000-0000-4000-8000-000000000${String(i).padStart(3, "0")}`,
  name: `Deck ${i}`,
  game: "mtg" as const,
  format: "standard",
  cardCount: 60,
  publishedAt: new Date("2026-12-01T00:00:00Z"),
  cards: [],
});

const render = async (params: Record<string, string> = {}) =>
  renderToStaticMarkup(
    await CommunityPage({ searchParams: Promise.resolve(params) }),
  );

beforeEach(() => {
  countMock.mockResolvedValue(30);
  pricesMock.mockResolvedValue({ prices: new Map(), fetchedAt: new Date() });
});
afterEach(() => {
  vi.clearAllMocks();
});

describe("community directory pagination (NDA-391)", () => {
  it("page 1 of 2: visible controls, true total, Next carries the page param", async () => {
    listMock.mockResolvedValue(Array.from({ length: 24 }, (_, i) => mkDeck(i)));
    const html = await render();
    expect(html).toContain('aria-label="Community pages"');
    expect(html).toContain("Page 1 of 2");
    expect(html).toContain("30 decks");
    expect(html).toContain('href="/decks/community?page=2"');
    expect(html).not.toContain("Previous");
    // True total, not the first page's length: count gets the real query.
    expect(countMock).toHaveBeenCalledWith({});
  });

  it("page 2 of 2: Previous returns to the bare path, Next disappears", async () => {
    listMock.mockResolvedValue(
      Array.from({ length: 6 }, (_, i) => mkDeck(24 + i)),
    );
    const html = await render({ page: "2" });
    expect(html).toContain("Page 2 of 2");
    expect(html).toContain("30 decks");
    expect(html).toContain('href="/decks/community"');
    expect(html).not.toContain("page=3");
    // Filters survive into page links.
    expect(countMock).toHaveBeenCalledWith({
      game: undefined,
      format: undefined,
    });
  });

  it("filters ride along in pagination hrefs", async () => {
    listMock.mockResolvedValue(Array.from({ length: 24 }, (_, i) => mkDeck(i)));
    const html = await render({ game: "pokemon" });
    expect(html).toContain("game=pokemon");
    expect(countMock).toHaveBeenCalledWith({
      game: "pokemon",
      format: undefined,
    });
  });

  it("site search q filters, shows in the form, and rides into page links", async () => {
    listMock.mockResolvedValue(Array.from({ length: 24 }, (_, i) => mkDeck(i)));
    const html = await render({ q: "burn" });
    expect(countMock).toHaveBeenCalledWith(
      expect.objectContaining({ q: "burn" }),
    );
    expect(listMock).toHaveBeenCalledWith(
      expect.objectContaining({ q: "burn" }),
    );
    expect(html).toContain('value="burn"');
    expect(html).toContain("q=burn");
  });

  it("out-of-range page falls back with a truthful counter and no phantom Previous", async () => {
    // Page 99: empty, then the fallback re-query returns page 1's decks —
    // WITH the q filter intact (spec-review finding: it used to drop q).
    listMock
      .mockResolvedValueOnce([])
      .mockResolvedValue(Array.from({ length: 24 }, (_, i) => mkDeck(i)));
    const html = await render({ page: "99", q: "burn" });
    expect(html).toContain("Page 1 of 2");
    expect(html).not.toContain("Page 99");
    expect(html).not.toContain(">Previous<");
    // q rides into the page link alongside the page param.
    expect(html).toContain("q=burn");
    expect(html).toContain("page=2");
    expect(listMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ q: "burn", page: 1 }),
    );
  });

  it("single page renders no nav, even for an out-of-range request", async () => {
    countMock.mockResolvedValue(2);
    listMock
      .mockResolvedValueOnce([])
      .mockResolvedValue([mkDeck(1), mkDeck(2)]);
    const html = await render({ page: "7" });
    expect(html).not.toContain('aria-label="Community pages"');
  });
});
