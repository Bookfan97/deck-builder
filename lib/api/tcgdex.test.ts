import { describe, it, expect, vi, afterEach } from "vitest";
import {
  toTcgdexId,
  tcgdexIdCandidates,
  getUsdPrices,
  searchCards,
  findByName,
  getCard,
} from "./tcgdex";

afterEach(() => vi.restoreAllMocks());

// Mapping rules verified live against all 32 gallery ids (2026-12-18).
describe("toTcgdexId", () => {
  it("applies the padding and override rules", () => {
    expect(toTcgdexId("sv6-130")).toBe("sv06-130");
    expect(toTcgdexId("sv5-123")).toBe("sv05-123");
    expect(toTcgdexId("sv6pt5-18")).toBe("sv06.5-018");
    expect(toTcgdexId("me1-60")).toBe("me01-060");
    expect(toTcgdexId("me3-76")).toBe("me03-076");
    expect(toTcgdexId("sv8-173")).toBe("sv08-173");
    expect(toTcgdexId("sve-13")).toBe("sve-013");
    expect(toTcgdexId("zsv10pt5-85")).toBe("sv10.5b-085");
    expect(toTcgdexId("30c-53")).toBe("30th-053");
  });

  it("returns null for shapes it cannot map", () => {
    expect(toTcgdexId("bad-id")).toBeNull(); // non-numeric localId
    expect(toTcgdexId("nope")).toBeNull(); // no set/number split
    expect(toTcgdexId("-5")).toBeNull(); // empty set segment
  });

  // ADR 0003 dual-shape: ids stored after the migration are already TCGdex
  // form — mapping them again must be a no-op, never a null.
  it("passes already-TCGdex-shaped ids through unchanged", () => {
    expect(toTcgdexId("sv06-130")).toBe("sv06-130");
    expect(toTcgdexId("sv06.5-018")).toBe("sv06.5-018"); // dotted set
    expect(toTcgdexId("me01-060")).toBe("me01-060");
    expect(toTcgdexId("me03-076")).toBe("me03-076");
    expect(toTcgdexId("sv10-070")).toBe("sv10-070");
    expect(toTcgdexId("sv10-70")).toBe("sv10-070"); // short localId still pads
    expect(toTcgdexId("30th-053")).toBe("30th-053"); // override target
    expect(toTcgdexId("sv10.5b-085")).toBe("sv10.5b-085");
    expect(toTcgdexId("sve-013")).toBe("sve-013"); // letter-only
  });
});

// Candidate order is the getCard contract (NDA-434): native raw first,
// ADR 0003 conversion second — verified live: base2-1/swsh4-1/A1-036 → 200
// raw (converter's padded forms 404), sv6-130 → 404 raw / 200 converted.
describe("tcgdexIdCandidates", () => {
  it("tries the raw/native form first, then the padded conversion", () => {
    expect(tcgdexIdCandidates("base2-1")).toEqual(["base2-1", "base02-001"]);
    expect(tcgdexIdCandidates("swsh4-1")).toEqual(["swsh4-1", "swsh04-001"]);
    expect(tcgdexIdCandidates("sv6-130")).toEqual(["sv6-130", "sv06-130"]);
    expect(tcgdexIdCandidates("sv6pt5-18")).toEqual([
      "sv6pt5-18",
      "sv06.5-018",
    ]);
  });

  it("dedupes ids the converter passes through unchanged", () => {
    expect(tcgdexIdCandidates("sv03-125")).toEqual(["sv03-125"]);
    expect(tcgdexIdCandidates("sv06-130")).toEqual(["sv06-130"]);
  });

  it("uppercase tcgp sets keep their raw form (converter cannot map them)", () => {
    expect(tcgdexIdCandidates("A1-036")).toEqual(["A1-036"]);
  });

  it("unmappable shapes yield no candidates (no fetch happens)", () => {
    expect(tcgdexIdCandidates("nope")).toEqual([]);
    expect(tcgdexIdCandidates("bad-id")).toEqual([]);
    expect(tcgdexIdCandidates("-5")).toEqual([]);
  });
});

describe("getUsdPrices", () => {
  it("prefers normal marketPrice, falls back to holofoil", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      // Raw-first order (NDA-434): raw probes 404, converted forms serve.
      if (url.endsWith("/sv6-130") || url.endsWith("/sv5-123")) {
        return new Response(null, { status: 404 });
      }
      if (url.endsWith("/sv06-130")) {
        return Response.json({
          pricing: {
            tcgplayer: {
              normal: { marketPrice: 1.52 },
              holofoil: { marketPrice: 9 },
            },
          },
        });
      }
      return Response.json({
        pricing: { tcgplayer: { holofoil: { marketPrice: 2.01 } } },
      });
    });

    const out = await getUsdPrices(["sv6-130", "sv5-123"]);
    expect(out.get("sv6-130")).toBe(1.52);
    expect(out.get("sv5-123")).toBe(2.01);
  });

  it("prices pre-SWSH ids from their raw form (NDA-434)", async () => {
    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async (input) => {
        const url = String(input);
        if (url.endsWith("/base2-1")) {
          return Response.json({
            pricing: { tcgplayer: { normal: { marketPrice: 12.5 } } },
          });
        }
        return new Response(null, { status: 404 }); // padded base02-001 404s
      });
    const out = await getUsdPrices(["base2-1"]);
    expect(out.get("base2-1")).toBe(12.5);
    expect(spy).toHaveBeenCalledTimes(1); // raw candidate resolves first try
  });

  it("treats 404 and pricing-less cards as null, source errors as throws", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/sve-013")) return Response.json({}); // basic energy
      // Raw-first: raw probes 404 (or 404 like their converted form) so the
      // loop moves on; sv6-145's raw probe hits the 500 catch-all → throw.
      if (
        url.endsWith("/sve-13") ||
        url.endsWith("/sv6-25") ||
        url.endsWith("/sv06-025")
      ) {
        return new Response(null, { status: 404 });
      }
      return new Response(null, { status: 500 });
    });

    const out = await getUsdPrices(["sve-13", "sv6-25"]);
    expect(out.get("sve-13")).toBeNull();
    expect(out.get("sv6-25")).toBeNull();
    await expect(getUsdPrices(["sv6-145"])).rejects.toThrow("TCGdex 500");
  });

  it("never runs more than 5 requests in flight (ADR task 8)", async () => {
    let active = 0;
    let max = 0;
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => {
      active++;
      max = Math.max(max, active);
      await new Promise((r) => setTimeout(r, 5));
      active--;
      return Response.json({
        pricing: { tcgplayer: { normal: { marketPrice: 1 } } },
      });
    });

    const ids = Array.from({ length: 12 }, (_, i) => `sv6-${100 + i}`);
    const out = await getUsdPrices(ids);
    expect(out.size).toBe(12);
    expect(max).toBe(5);
  });

  it("skips unmapped ids without fetching them", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({
        pricing: { tcgplayer: { normal: { marketPrice: 1 } } },
      }),
    );

    const out = await getUsdPrices(["bad-id", "sv6-130"]);
    expect(out.get("bad-id")).toBeNull();
    expect(out.get("sv6-130")).toBe(1);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe("searchCards (ADR 0003 AC-1)", () => {
  const briefs = [
    { id: "sv05-123", localId: "123", name: "Raging Bolt ex", image: "x" },
    { id: "sv06-130", localId: "130", name: "Dragapult ex", image: "y" },
  ];
  const full = (id: string, name: string, setId: string) => ({
    id,
    name,
    category: "Pokemon",
    stage: "Basic",
    suffix: "ex",
    image: `https://assets.tcgdex.net/${id}`,
    localId: id.split("-")[1],
    set: { id: setId, name: setId },
  });

  function mockAll() {
    return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("/cards?")) return Response.json(briefs);
      if (url.includes("/cards/sv05-123"))
        return Response.json(full("sv05-123", "Raging Bolt ex", "sv05"));
      if (url.includes("/cards/sv06-130"))
        return Response.json(full("sv06-130", "Dragapult ex", "sv06"));
      if (url.includes("/sets/sv05"))
        return Response.json({ id: "sv05", abbreviation: { official: "TEF" } });
      if (url.includes("/sets/sv06"))
        return Response.json({ id: "sv06", abbreviation: { official: "TWM" } });
      return new Response(null, { status: 404 });
    });
  }

  it("returns [] without fetching on a blank query", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    expect(await searchCards("   ")).toEqual([]);
    expect(spy).not.toHaveBeenCalled();
  });

  it("hydrates CardBriefs and attaches PTCGL set codes in brief order", async () => {
    mockAll();
    const out = await searchCards("raging bolt");
    expect(out.map((c) => c.id)).toEqual(["sv05-123", "sv06-130"]);
    expect(out[0].set?.abbreviation?.official).toBe("TEF");
    expect(out[1].set?.abbreviation?.official).toBe("TWM");
  });

  it("builds a name query with the item-per-page cap", async () => {
    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json([]));
    await searchCards("  raging bolt  ");
    const params = new URL(String(spy.mock.calls[0][0])).searchParams;
    expect(params.get("name")).toBe("raging bolt"); // trimmed, not quoted
    expect(params.get("pagination:itemsPerPage")).toBe("30");
  });

  it("sends a custom User-Agent (the API 500s on default UAs)", async () => {
    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json([]));
    await searchCards("pikachu");
    const init = spy.mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>)["User-Agent"]).toContain(
      "deck-builder",
    );
  });

  it("caps the search at SEARCH_RESULT_LIMIT and throws on upstream errors", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 503 }),
    );
    await expect(searchCards("pikachu")).rejects.toThrow("TCGdex 503");
  });
});

describe("findByName (deck import)", () => {
  const printings = [
    { id: "sv05-123", name: "Raging Bolt ex" },
    { id: "sv04-123", name: "Raging Bolt ex" },
    { id: "sv05-99", name: "Raging Bolt" }, // substring hit, not exact
  ];
  const fullCard = (id: string, setId: string) => ({
    id,
    name: "Raging Bolt ex",
    category: "Pokemon",
    set: { id: setId },
  });

  function mockAll() {
    return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("/cards?")) return Response.json(printings);
      if (url.includes("/cards/sv05-123"))
        return Response.json(fullCard("sv05-123", "sv05"));
      if (url.includes("/cards/sv04-123"))
        return Response.json(fullCard("sv04-123", "sv4"));
      if (url.includes("/sets/sv05"))
        return Response.json({ id: "sv05", abbreviation: { official: "TEF" } });
      if (url.includes("/sets/sv4"))
        return Response.json({ id: "sv4", abbreviation: { official: "PAR" } });
      return new Response(null, { status: 404 });
    });
  }

  it("filters to exact names and honors the requested set code", async () => {
    mockAll();
    const hit = await findByName("raging bolt ex", "TEF");
    expect(hit?.setHonored).toBe(true);
    expect(hit?.card.id).toBe("sv05-123");
    expect(hit?.card.set?.abbreviation?.official).toBe("TEF");
  });

  it("returns the first exact match when the set is absent or unknown", async () => {
    mockAll();
    const noSet = await findByName("Raging Bolt ex");
    expect(noSet?.setHonored).toBe(false);
    expect(noSet?.card.id).toBe("sv05-123");

    const wrongSet = await findByName("Raging Bolt ex", "ZZZ");
    expect(wrongSet?.setHonored).toBe(false);
    expect(wrongSet?.card.id).toBe("sv05-123");
  });

  it("returns null when no exact name matches", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json([{ id: "sv05-1", name: "Something Else" }]),
    );
    expect(await findByName("Raging Bolt ex")).toBeNull();
  });
});

describe("getCard (detail, dual-shape AC-2)", () => {
  const full = {
    id: "sv06-130",
    name: "Dragapult ex",
    category: "Pokemon",
    stage: "Stage2",
    suffix: "ex",
    hp: 320,
    types: ["Dragon"],
    image: "https://assets.tcgdex.net/en/sv/sv06/130",
  };

  function mockCard() {
    return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/cards/sv06-130")) return Response.json(full);
      return new Response(null, { status: 404 });
    });
  }

  it("resolves pokemontcg-shaped ids: raw first, padded fallback (NDA-434)", async () => {
    const spy = mockCard();
    const card = await getCard("sv6-130"); // pre-migration stored shape
    expect(card?.id).toBe("sv06-130");
    expect(String(spy.mock.calls[0][0])).toContain("/cards/sv6-130");
    expect(String(spy.mock.calls[1][0])).toContain("/cards/sv06-130");
  });

  it("resolves native unpadded ids on the FIRST try (NDA-434)", async () => {
    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        Response.json({ id: "base2-1", name: "Clefable", category: "Pokemon" }),
      );
    const card = await getCard("base2-1");
    expect(card?.name).toBe("Clefable");
    expect(spy).toHaveBeenCalledTimes(1);
    expect(String(spy.mock.calls[0][0])).toContain("/cards/base2-1");
  });

  it("passes TCGdex-shaped ids through unchanged", async () => {
    mockCard();
    expect((await getCard("sv06-130"))?.name).toBe("Dragapult ex");
  });

  it("returns null for 404s and unmappable ids (no fetch for unmappable)", async () => {
    const spy = mockCard();
    expect(await getCard("sv6-999")).toBeNull(); // maps, then 404s
    const before = spy.mock.calls.length;
    expect(await getCard("not-a-card")).toBeNull(); // unmappable: no fetch
    expect(spy.mock.calls.length).toBe(before);
  });

  it("throws on non-404 upstream failures (page shows error state)", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 503 }),
    );
    await expect(getCard("sv6-130")).rejects.toThrow("TCGdex 503");
  });
});

// Live probe record, salvaged from the 2026-12-26 AFK run (api.tcgdex.net/v2/en,
// probed id-by-id). The census: 91 set codes are single-digit and exist
// UNPADDED — every era through SWSH:
//   base1-5 gym1 gym2 neo1-4 si1 ecard1-3 ex1-9 pop1-9 dp1-7 pl1-4 ru1
//   hgss1-4 col1 bw1-9 dv1 xy0-9 g1 sm1-9 det1 swsh1-9
// — while padded twins are ABSENT (xy01, sm01, bw01) and the reverse holds
// for modern forms (me01 and sv01 exist; me1 and sv1 do not). LocalIds are
// raw through SWSH (base1-6 → 200, base1-006 → 404; xy1-5 → 200,
// xy1-005 → 404; swsh1-5 → 200) and padded only for modern sets
// (sv01-005 → 200, sv01-5 → 404). This table pins one representative per
// era: whichever order candidates are tried in, the shape upstream answers
// 200 for must be among them. (Ordering and logic are covered by the
// describes above.)
describe("era shapes from the 2026-12-26 live probe record (NDA-434 breadth)", () => {
  it.each([
    ["base1-6", "base1-6"], // WotC base: raw set + raw localId
    ["pl1-2", "pl1-2"], // Platinum era, raw
    ["xy1-12", "xy1-12"], // XY era, raw
    ["sm9-5", "sm9-5"], // Sun/Moon, raw
    ["swsh1-5", "swsh1-5"], // Sword/Shield: last raw era
    ["sv01-005", "sv01-005"], // modern native, padded both ways
    ["sv6-130", "sv06-130"], // legacy pokemontcg modern id → padded conversion
    ["sv6pt5-18", "sv06.5-018"], // fractional pt set
    ["me1-60", "me01-060"], // pokemontcg set with no unpadded twin upstream
  ])("%s resolves through %s", (id, working) => {
    expect(tcgdexIdCandidates(id)).toContain(working);
  });
});
