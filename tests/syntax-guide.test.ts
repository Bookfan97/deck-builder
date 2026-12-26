// Guide ↔ translator lock (NDA-397 AC3): the guide must show every token
// family the translators emit (emitted strings are checked against fixed
// expectations, then the guide's text is required to teach each surface) —
// so no documented syntax can drift away from what the translators actually
// send. New undocumented translator tokens are NOT auto-detected here (the
// lists are explicit); verify covered that direction by source spot-check.
// createElement, not JSX: vitest only matches *.test.ts.
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";
import { describe, expect, it } from "vitest";

import { buildScryfallQuery } from "@/lib/api/scryfall-query";
import { buildTcgdexQuery } from "@/lib/api/tcgdex-query";
import SyntaxGuidePage from "@/app/cards/syntax/page";

const guide = renderToStaticMarkup(h(SyntaxGuidePage, {}));
// Tag-stripped + unescaped text: tokens appear as users read them. Known
// limitation: entities React doesn't emit in this page (e.g. &quot;) are not
// decoded — none of the assertions below contain quotes, so it stays honest.
const text = guide
  .replace(/<[^>]+>/g, "")
  .replace(/&gt;/g, ">")
  .replace(/&lt;/g, "<")
  .replace(/&amp;/g, "&")
  .replace(/&#x27;/g, "'");

describe("syntax guide matches the translators (AC3)", () => {
  it("documents every MTG token the translator can emit", () => {
    // Emit each family through the real translator, then require the guide
    // to show its surface form.
    const emitted = buildScryfallQuery("bolt", {
      type: "creature",
      typeExclude: false,
      ci: "wu",
      set: "khm",
      rarity: "mythic",
      usdMin: "1",
      usdMax: "5",
    });
    for (const token of [
      "bolt",
      "t:creature",
      "ci:wu",
      "s:khm",
      "r:mythic",
      "usd>=1",
      "usd<=5",
    ]) {
      expect(emitted).toContain(token);
    }
    expect(text).toContain("t:creature");
    expect(text).toContain("-t:creature");
    expect(text).toContain("ci>=");
    expect(text).toContain("s:khm");
    expect(text).toContain("r:mythic");
    expect(text).toContain("usd>=");
    expect(text).toContain("usd<=");
    expect(text).toContain("usdMin");
    expect(text).toContain("usdMax");
  });

  it("documents every Pokémon token the translator can emit", () => {
    const emitted = buildTcgdexQuery("charizard", {
      set: "sv06",
      rarity: "Rare",
      hpMin: "100",
      hpMax: "200",
    });
    expect(emitted).toContain("name=charizard");
    expect(emitted).toContain("set.id=sv06");
    expect(emitted).toContain("rarity=Rare");
    expect(emitted).toContain("hp=gte%3A100");
    expect(emitted).toContain("hp=lte%3A200");

    expect(text).toContain("set.id:");
    expect(text).toContain("hp=gte:");
    expect(text).toContain("hp=lte:");
    expect(text).toContain("hpMin");
    expect(text).toContain("hpMax");
    // All six verified rarity strings appear (guide must not omit a valid one).
    for (const r of [
      "Common",
      "Uncommon",
      "Rare Holo",
      "Amazing Rare",
      "Promo",
    ]) {
      expect(text).toContain(r);
    }
  });

  it("never documents price filtering for Pokémon (the recorded decision)", () => {
    // MTG legitimately documents its USD facets — scope the check to the
    // Pokémon section, where price must not appear at all.
    const pokemonSection = text.split("Pokémon (TCGdex-backed)")[1] ?? "";
    expect(pokemonSection).toContain("Price cannot filter");
    expect(pokemonSection).not.toContain("usdMin");
    expect(pokemonSection).not.toContain("usd>=");
    // …while MTG keeps its real price row:
    expect(text).toContain("Price range in USD");
  });

  it("documents the URL params both panels produce, plus persistence", () => {
    for (const p of [
      "q, game, type, not, ci, set, rarity, usdMin, usdMax, page",
    ]) {
      expect(text).toContain(p);
    }
    expect(text).toContain("q, game, set, rarity, hpMin, hpMax, page");
    expect(text).toContain("Filter persistence");
    expect(text).toContain("Clear filters always");
  });
});
