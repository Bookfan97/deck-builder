import { describe, it, expect, vi, afterEach } from "vitest";
import { searchCards, getCard } from "./pokemontcg";

afterEach(() => vi.restoreAllMocks());

describe("pokemontcg client", () => {
  it("returns empty array for blank query without fetching", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    expect(await searchCards("  ")).toEqual([]);
    expect(spy).not.toHaveBeenCalled();
  });

  it("wraps the query in a field-scoped quoted phrase and strips user quotes", async () => {
    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ data: [], page: 1, pageSize: 25, count: 0, totalCount: 0 }));

    await searchCards('charizard "ex"');

    const url = spy.mock.calls[0][0] as string;
    const q = decodeURIComponent(url.split("q=")[1]);
    expect(q).toBe('name:"charizard ex"');
  });

  it("sends a custom User-Agent (the API 500s on default UAs)", async () => {
    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ data: [], page: 1, pageSize: 25, count: 0, totalCount: 0 }));

    await searchCards("pikachu");

    const init = spy.mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>)["User-Agent"]).toContain("deck-builder");
  });

  it("throws on API errors", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 500 }));
    await expect(searchCards("pikachu")).rejects.toThrow("Pokémon TCG search failed: 500");
  });

  it("getCard returns null on 404", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 404 }));
    expect(await getCard("missing")).toBeNull();
  });
});
