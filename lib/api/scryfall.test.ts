import { describe, it, expect, vi, afterEach } from "vitest";
import { searchCards, searchCardsPaged, getCard } from "./scryfall";

afterEach(() => vi.restoreAllMocks());

describe("scryfall client", () => {
  it("returns empty array for blank query without fetching", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    expect(await searchCards("   ")).toEqual([]);
    expect(spy).not.toHaveBeenCalled();
  });

  it("returns empty array on 404 (no matches)", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 404 }),
    );
    expect(await searchCards("lightning bolt")).toEqual([]);
  });

  it("throws on server errors", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 500 }),
    );
    await expect(searchCards("bolt")).rejects.toThrow("Scryfall search failed: 500");
  });

  it("returns card data on success", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({
        data: [{ id: "abc", name: "Lightning Bolt", type_line: "Instant" }],
        has_more: false,
      }),
    );
    const cards = await searchCards("lightning bolt");
    expect(cards).toHaveLength(1);
    expect(cards[0].name).toBe("Lightning Bolt");
  });

  it("getCard returns null on 404", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 404 }),
    );
    expect(await getCard("missing")).toBeNull();
  });

  describe("searchCardsPaged (NDA-393)", () => {
    it("appends the page param and maps the true total", async () => {
      const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
        Response.json({
          data: [{ id: "a", name: "Sol Ring", type_line: "Artifact" }],
          has_more: true,
          total_cards: 4000,
        }),
      );
      const { cards, total } = await searchCardsPaged("t:creature", 3);
      expect(cards).toHaveLength(1);
      expect(total).toBe(4000);
      const url = String(spy.mock.calls[0][0]);
      expect(url).toContain("page=3");
      expect(url).toContain(encodeURIComponent("t:creature"));
    });

    it("treats an out-of-range page (Scryfall 404) as empty, not an error", async () => {
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(null, { status: 404 }),
      );
      expect(await searchCardsPaged("t:creature", 99)).toEqual({
        cards: [],
        total: 0,
      });
    });

    it("treats Scryfall 422 (page past the end, hand-edited URL) as empty", async () => {
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(null, { status: 422 }),
      );
      expect(await searchCardsPaged("t:creature", 999)).toEqual({
        cards: [],
        total: 0,
      });
    });

    it("falls back to the data length when total_cards is absent", async () => {
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        Response.json({
          data: [{ id: "a", name: "Sol Ring", type_line: "Artifact" }],
          has_more: false,
        }),
      );
      expect((await searchCardsPaged("sol ring")).total).toBe(1);
    });

    it("skips the fetch for a blank query", async () => {
      const spy = vi.spyOn(globalThis, "fetch");
      expect(await searchCardsPaged("   ")).toEqual({ cards: [], total: 0 });
      expect(spy).not.toHaveBeenCalled();
    });
  });
});
