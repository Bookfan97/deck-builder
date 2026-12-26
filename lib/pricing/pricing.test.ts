import { describe, it, expect, vi, afterEach } from "vitest";

// `use cache` is an inert string under Vitest; cacheLife needs Next's runtime.
vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

import {
  getDeckPrices,
  summarizeDeckPrices,
  formatPricesAsOf,
} from "./index";

afterEach(() => vi.restoreAllMocks());

describe("getDeckPrices", () => {
  it("maps Scryfall collection prices to numbers, missing ids to null", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({
        data: [
          { id: "a", prices: { usd: "1.25" } },
          { id: "b", prices: { usd: null } },
        ],
        not_found: [{ identifier: { id: "c" } }],
      }),
    );

    const result = await getDeckPrices("mtg", ["c", "a", "b"]);
    expect(result.prices.get("a")).toBe(1.25);
    expect(result.prices.get("b")).toBeNull();
    expect(result.prices.get("c")).toBeNull();
    expect(result.fetchedAt).toBeTruthy();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("dedupes and sorts ids so one id set shares a cache entry", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ data: [] }),
    );

    await getDeckPrices("mtg", ["z", "a", "z"]);
    const body = JSON.parse((spy.mock.calls[0][1] as RequestInit).body as string);
    expect(body.identifiers).toEqual([{ id: "a" }, { id: "z" }]);
  });

  it("chunks batches over 100 ids", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ data: [] }),
    );
    const ids = Array.from({ length: 150 }, (_, i) => `id-${i}`);

    await getDeckPrices("mtg", ids);

    expect(spy).toHaveBeenCalledTimes(2);
    const first = JSON.parse((spy.mock.calls[0][1] as RequestInit).body as string);
    const second = JSON.parse((spy.mock.calls[1][1] as RequestInit).body as string);
    expect(first.identifiers).toHaveLength(100);
    expect(second.identifiers).toHaveLength(50);
  });

  it("degrades to all null on upstream failure and never throws", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 503 }),
    );

    const result = await getDeckPrices("mtg", ["a", "b"]);
    expect([...result.prices.values()]).toEqual([null, null]);
  });

  it("prices Pokemon through TCGdex: normal first, gaps to null", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/sv06-130")) {
        return Response.json({
          pricing: {
            tcgplayer: {
              normal: { marketPrice: 1.52 },
              holofoil: { marketPrice: 9.99 },
            },
          },
        });
      }
      if (url.endsWith("/sve-013")) return Response.json({}); // energy: no pricing
      // Every era-shaped candidate for sv6-25 must miss the same way; a 500
      // on a fallback candidate would degrade the whole deck (by design).
      if (
        url.endsWith("/sv06-025") ||
        url.endsWith("/sv6-25") ||
        url.endsWith("/sv6-025") ||
        url.endsWith("/sv06-25")
      ) {
        return new Response(null, { status: 404 });
      }
      return new Response(null, { status: 500 });
    });

    const result = await getDeckPrices("pokemon", ["sv6-130", "sve-13", "sv6-25"]);
    expect(result.prices.get("sv6-130")).toBe(1.52);
    expect(result.prices.get("sve-13")).toBeNull();
    expect(result.prices.get("sv6-25")).toBeNull();
    // Bounded work, not one-per-id: each id may walk its era candidates
    // (NDA-434), at most 4 per id.
    expect(spy.mock.calls.length).toBeLessThanOrEqual(12);
    expect(spy.mock.calls.filter((c) => String(c[0]).endsWith("/sv06-130"))).toHaveLength(1);
    expect(result.fetchedAt).toBeTruthy();
  });

  it("degrades Pokemon to all null on TCGdex failure and never throws", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network down"));

    const result = await getDeckPrices("pokemon", ["sv6-130", "sv5-123"]);
    expect([...result.prices.values()]).toEqual([null, null]);
  });

  it("prices decks stored with TCGdex-shaped ids (dual-shape, ADR 0003)", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) =>
      String(input).endsWith("/sv06.5-018")
        ? Response.json({ pricing: { tcgplayer: { normal: { marketPrice: 0.55 } } } })
        : new Response(null, { status: 500 }),
    );

    const result = await getDeckPrices("pokemon", ["sv06.5-018"]);
    expect(result.prices.get("sv06.5-018")).toBe(0.55);
    expect(result.fetchedAt).toBeTruthy();
  });

  it("returns an empty result for an empty id list without fetching", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    const result = await getDeckPrices("mtg", []);
    expect(result.prices.size).toBe(0);
    expect(spy).not.toHaveBeenCalled();
  });
});

describe("summarizeDeckPrices (ADR AC-6 partial rules)", () => {
  it("weights the total by count", () => {
    const s = summarizeDeckPrices([
      { price: 1.0, count: 4 },
      { price: 10.5, count: 2 },
    ]);
    expect(s.text).toBe("≈ $25.00");
    expect(s.pricedCount).toBe(2);
    expect(s.unpricedCount).toBe(0);
  });

  it("excludes unpriced rows and annotates the count", () => {
    const s = summarizeDeckPrices([
      { price: 2.0, count: 4 },
      { price: null, count: 1 },
    ]);
    expect(s.text).toBe("≈ $8.00 (1 card unpriced)");
    expect(s.unpricedCount).toBe(1);
  });

  it("pluralizes the unpriced annotation", () => {
    const s = summarizeDeckPrices([
      { price: 1.0, count: 1 },
      { price: null, count: 2 },
      { price: null, count: 3 },
    ]);
    expect(s.text).toContain("(2 cards unpriced)");
  });

  it("reads Price unavailable when nothing is priced", () => {
    const s = summarizeDeckPrices([
      { price: null, count: 4 },
      { price: null, count: 56 },
    ]);
    expect(s.text).toBe("Price unavailable");
    expect(s.pricedCount).toBe(0);
  });
});

describe("formatPricesAsOf", () => {
  it("formats the UTC date without timezone drift", () => {
    expect(formatPricesAsOf("2026-12-16T03:00:00.000Z")).toBe(
      "Prices as of Dec 16, 2026",
    );
    expect(formatPricesAsOf("2026-01-05T23:59:59.999Z")).toBe(
      "Prices as of Jan 5, 2026",
    );
  });
});
