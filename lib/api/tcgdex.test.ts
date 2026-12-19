import { describe, it, expect, vi, afterEach } from "vitest";
import { toTcgdexId, getUsdPrices } from "./tcgdex";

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

describe("getUsdPrices", () => {
  it("prefers normal marketPrice, falls back to holofoil", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/sv06-130")) {
        return Response.json({
          pricing: { tcgplayer: { normal: { marketPrice: 1.52 }, holofoil: { marketPrice: 9 } } },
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

  it("treats 404 and pricing-less cards as null, source errors as throws", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/sve-013")) return Response.json({}); // basic energy
      if (url.endsWith("/sv06-025")) return new Response(null, { status: 404 });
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
      return Response.json({ pricing: { tcgplayer: { normal: { marketPrice: 1 } } } });
    });

    const ids = Array.from({ length: 12 }, (_, i) => `sv6-${100 + i}`);
    const out = await getUsdPrices(ids);
    expect(out.size).toBe(12);
    expect(max).toBe(5);
  });

  it("skips unmapped ids without fetching them", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ pricing: { tcgplayer: { normal: { marketPrice: 1 } } } }),
    );

    const out = await getUsdPrices(["bad-id", "sv6-130"]);
    expect(out.get("bad-id")).toBeNull();
    expect(out.get("sv6-130")).toBe(1);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
