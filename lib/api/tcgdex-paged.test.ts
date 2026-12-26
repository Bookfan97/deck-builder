// Paged Pokémon search (NDA-396): full-set fetch for exact counts, in-page
// slice, hydration only for the visible page, out-of-range clamp.
import { describe, it, expect, vi, afterEach } from "vitest";

import { POKEMON_PAGE_SIZE, searchCardsPaged } from "./tcgdex";

afterEach(() => vi.restoreAllMocks());

const briefList = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ id: `brief-${i}` }));

function mockFetch(list: unknown[]) {
  return vi.spyOn(globalThis, "fetch").mockImplementation((async (
    input: RequestInfo | URL,
  ) => {
    const url = String(input);
    if (url.includes("/cards?")) return Response.json(list);
    // hydrate: /cards/<id>
    const id = url.split("/cards/")[1] ?? "x";
    return Response.json({ id, name: `Card ${id}` });
  }) as typeof fetch);
}

describe("tcgdex searchCardsPaged", () => {
  it("skips the fetch for an empty query", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    expect(await searchCardsPaged("")).toEqual({
      cards: [],
      total: 0,
      page: 1,
    });
    expect(spy).not.toHaveBeenCalled();
  });

  it("builds the full-set URL with the translator query and the 50000 cap", async () => {
    const spy = mockFetch(briefList(1));
    await searchCardsPaged("rarity=Rare&hp=gte%3A100");
    const url = String(spy.mock.calls[0][0]);
    expect(url).toContain("rarity=Rare");
    expect(url).toContain("hp=gte%3A100");
    expect(url).toContain("pagination:itemsPerPage=50000");
  });

  it("maps the exact total and hydrates only the visible page's ids", async () => {
    const spy = mockFetch(briefList(100));
    const { cards, total, page } = await searchCardsPaged("name=x", 3);
    expect(total).toBe(100);
    expect(page).toBe(3);
    expect(cards).toHaveLength(100 - 2 * POKEMON_PAGE_SIZE); // 4 left on page 3 of 48s
    // list fetch + only the 4 slice hydrations (no set fetches: mock cards have no set)
    expect(spy).toHaveBeenCalledTimes(1 + (100 - 2 * POKEMON_PAGE_SIZE));
  });

  it("clamps an out-of-range page to the real last page", async () => {
    mockFetch(briefList(50));
    const { total, page, cards } = await searchCardsPaged("name=x", 99);
    expect(total).toBe(50);
    expect(page).toBe(2); // ceil(50/48)
    expect(cards).toHaveLength(2); // the real last page's contents
  });

  it("encodes literally-percent-encoded brief ids (exu-%3F regression, NDA-396 verify)", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation((async (
      input: RequestInfo | URL,
    ) => {
      const url = String(input);
      if (url.includes("/cards?")) return Response.json([{ id: "exu-%3F" }]);
      if (!url.includes("%253F")) {
        throw new Error(`raw id leaked into URL: ${url}`);
      }
      return Response.json({ id: "exu-%3F", name: "Unown ?" });
    }) as typeof fetch);
    const { cards, total } = await searchCardsPaged("rarity=Rare");
    expect(total).toBe(1);
    expect(cards[0].name).toBe("Unown ?");
    expect(String(spy.mock.calls[1][0])).toContain("exu-%253F");
  });

  it("treats a 404 as empty and throws on server errors", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 404 }),
    );
    expect(await searchCardsPaged("name=x")).toEqual({
      cards: [],
      total: 0,
      page: 1,
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 500 }),
    );
    await expect(searchCardsPaged("name=x")).rejects.toThrow("TCGdex 500");
  });
});
