// Facet translator (NDA-393): facets → Scryfall syntax. The ticket's named
// new seam — negation, ranges and page parsing all live here.
import { describe, expect, it } from "vitest";

import {
  buildScryfallQuery,
  hasAnyFacet,
  parseMtgFacets,
} from "@/lib/api/scryfall-query";

describe("buildScryfallQuery", () => {
  it("passes a plain name term through untouched", () => {
    expect(buildScryfallQuery("lightning bolt", {})).toBe("lightning bolt");
  });

  it("combines facets with the name term (space = AND)", () => {
    expect(
      buildScryfallQuery("bolt", { type: "instant", rarity: "common" }),
    ).toBe("bolt t:instant r:common");
  });

  it("supports negation of the type facet", () => {
    expect(buildScryfallQuery("", { type: "land", typeExclude: true })).toBe(
      "-t:land",
    );
    expect(
      buildScryfallQuery("beast", { type: "creature", typeExclude: false }),
    ).toBe("beast t:creature");
  });

  it("maps color identity, including the multicolor shorthand", () => {
    expect(buildScryfallQuery("", { ci: "wu" })).toBe("ci:wu");
    expect(buildScryfallQuery("", { ci: "multi" })).toBe("ci>=2");
  });

  it("lowercases set codes and keeps rarity tokens", () => {
    expect(buildScryfallQuery("", { set: "KHM", rarity: "mythic" })).toBe(
      "s:khm r:mythic",
    );
  });

  it("builds price ranges and drops invalid bounds", () => {
    expect(buildScryfallQuery("", { usdMin: "1", usdMax: "5.5" })).toBe(
      "usd>=1 usd<=5.5",
    );
    expect(buildScryfallQuery("", { usdMin: "abc" })).toBe("");
    expect(buildScryfallQuery("", { usdMin: "-2" })).toBe("");
    expect(buildScryfallQuery("", { usdMax: "" })).toBe("");
  });
});

describe("parseMtgFacets", () => {
  it("reads known params, ignores unknown/blank ones, clamps the page", () => {
    expect(
      parseMtgFacets({
        type: "creature",
        not: "1",
        ci: "r",
        rarity: "rare",
        usdMin: "2",
        page: "3",
        junk: "x",
        set: "  ",
      }),
    ).toEqual({
      type: "creature",
      typeExclude: true,
      ci: "r",
      set: undefined,
      rarity: "rare",
      usdMin: "2",
      usdMax: undefined,
      page: 3,
    });
  });

  it("defaults page to 1 and treats non-numeric pages as 1", () => {
    expect(parseMtgFacets({}).page).toBe(1);
    expect(parseMtgFacets({ page: "0" }).page).toBe(1);
    expect(parseMtgFacets({ page: "abc" }).page).toBe(1);
    expect(parseMtgFacets({ page: "-4" }).page).toBe(1);
  });

  it("only flags typeExclude when the checkbox param is exactly 1", () => {
    expect(parseMtgFacets({ not: "1" }).typeExclude).toBe(true);
    expect(parseMtgFacets({ not: "0" }).typeExclude).toBe(false);
    expect(parseMtgFacets({}).typeExclude).toBe(false);
  });
});

describe("hasAnyFacet", () => {
  it("is true only when at least one facet is set", () => {
    expect(hasAnyFacet({})).toBe(false);
    expect(hasAnyFacet({ type: "creature" })).toBe(true);
    expect(hasAnyFacet({ usdMax: "3" })).toBe(true);
    expect(hasAnyFacet({ typeExclude: true })).toBe(false);
  });
});
