import { describe, it, expect, vi, afterEach } from "vitest";
import { searchCards, getCard } from "./scryfall";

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
});
