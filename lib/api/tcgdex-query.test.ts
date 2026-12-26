// Pokémon facet translator (NDA-396): facets → TCGdex params. The ticket's
// named seam — ranges, sets, rarity and page parsing live here; price is
// deliberately absent (13 probed shapes failed; briefs carry no pricing).
import { describe, expect, it } from "vitest";

import {
  buildTcgdexQuery,
  hasAnyPokemonFacet,
  parsePokemonFacets,
} from "./tcgdex-query";

describe("buildTcgdexQuery", () => {
  it("emits name + set.id + rarity as their exact param names", () => {
    const p = new URLSearchParams(
      buildTcgdexQuery("pikachu", { set: "sv06", rarity: "Rare" }),
    );
    expect(p.get("name")).toBe("pikachu");
    expect(p.get("set.id")).toBe("sv06");
    expect(p.get("rarity")).toBe("Rare");
  });

  it("emits BOTH hp bounds as duplicate keys (TCGdex ANDs them — proven live)", () => {
    const p = new URLSearchParams(
      buildTcgdexQuery("", { hpMin: "90", hpMax: "120" }),
    );
    expect(p.getAll("hp")).toEqual(["gte:90", "lte:120"]);
  });

  it("emits a lone hp bound", () => {
    expect(
      new URLSearchParams(buildTcgdexQuery("", { hpMin: "100" })).getAll("hp"),
    ).toEqual(["gte:100"]);
    expect(
      new URLSearchParams(buildTcgdexQuery("", { hpMax: "50" })).getAll("hp"),
    ).toEqual(["lte:50"]);
  });

  it("drops invalid hp bounds instead of passing them through", () => {
    expect(buildTcgdexQuery("", { hpMin: "abc" })).toBe("");
    expect(buildTcgdexQuery("", { hpMin: "-2", hpMax: "" })).toBe("");
    // Number("Infinity") fails the finite check → dropped, not emitted.
    expect(buildTcgdexQuery("", { hpMax: "Infinity" })).toBe("");
  });

  it("keeps the set id case-significant and trims it (sv06 vs A1)", () => {
    const p = new URLSearchParams(buildTcgdexQuery("", { set: " A2b " }));
    expect(p.get("set.id")).toBe("A2b");
    const p2 = new URLSearchParams(buildTcgdexQuery("", { set: "sv06" }));
    expect(p2.get("set.id")).toBe("sv06");
  });

  it("encodes everything into a query string; all-empty → empty string", () => {
    expect(buildTcgdexQuery("", {})).toBe("");
    expect(buildTcgdexQuery("  ", {})).toBe("");
    const encoded = buildTcgdexQuery("charizard ex", { rarity: "Rare Holo" });
    expect(encoded).toContain("name=charizard+ex");
    expect(encoded).toContain("rarity=Rare+Holo");
  });
});

describe("parsePokemonFacets", () => {
  it("reads known params, ignores unknown/blank, clamps the page", () => {
    expect(
      parsePokemonFacets({
        set: "sv06",
        rarity: "Rare",
        hpMin: "90",
        hpMax: "120",
        page: "3",
        junk: "x",
        type: "creature",
      }),
    ).toEqual({
      set: "sv06",
      rarity: "Rare",
      hpMin: "90",
      hpMax: "120",
      page: 3,
    });
  });

  it("defaults page to 1 and treats junk pages as 1", () => {
    expect(parsePokemonFacets({}).page).toBe(1);
    expect(parsePokemonFacets({ page: "0" }).page).toBe(1);
    expect(parsePokemonFacets({ page: "abc" }).page).toBe(1);
  });

  it("blanks collapse to undefined", () => {
    const f = parsePokemonFacets({ set: "  ", rarity: "" });
    expect(f.set).toBeUndefined();
    expect(f.rarity).toBeUndefined();
  });
});

describe("hasAnyPokemonFacet", () => {
  it("true only when at least one facet is set", () => {
    expect(hasAnyPokemonFacet({})).toBe(false);
    expect(hasAnyPokemonFacet({ set: "sv06" })).toBe(true);
    expect(hasAnyPokemonFacet({ hpMax: "90" })).toBe(true);
    expect(hasAnyPokemonFacet({ rarity: "" })).toBe(false);
  });
});
