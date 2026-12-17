import { describe, it, expect } from "vitest";
import { galleryDecks } from "./index";
import { validateDeck } from "@/lib/validation";

// ADR 0001 task 1 / AC-4: every gallery deck must pass the existing
// Standard legality engine, and Magic cards are re-checked LIVE against
// Scryfall so a deck can never ship on stale stored flags. CI fails here
// if any deck is illegal.
//
// Pokémon has no external legality source yet (TCGdex has no legality API;
// lib/validation only enforces size/copy rules for that game) — those decks
// are engine-checked only, commented when they land.

const HEADERS = {
  "User-Agent": "deck-builder/1.0 (https://github.com/Bookfan97/deck-builder)",
  Accept: "application/json",
};

describe("gallery content", () => {
  it("has unique slugs (AC-3 prefill keys on them)", () => {
    const slugs = galleryDecks.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(galleryDecks.map((d) => [d.slug, d] as const))(
    "%s passes the Standard validation engine",
    (_slug, deck) => {
      expect(deck.cards.length).toBeGreaterThan(0);
      expect(deck.format).toBe("standard");
      expect(validateDeck(deck.game, deck.cards, deck.format)).toEqual([]);
    },
  );

  it("every Magic card is Standard legal right now (live Scryfall check)", async () => {
    const mtgDecks = galleryDecks.filter((d) => d.game === "mtg");
    expect(mtgDecks.length).toBeGreaterThan(0);

    const uniqueIds = [...new Set(mtgDecks.flatMap((d) => d.cards.map((c) => c.id)))];
    expect(uniqueIds.length).toBeGreaterThan(0);

    const notLegal: string[] = [];
    for (const id of uniqueIds) {
      const res = await fetch(`https://api.scryfall.com/cards/${id}`, {
        headers: HEADERS,
      });
      if (res.status === 404) {
        notLegal.push(`${id} (404 not found)`);
        continue;
      }
      if (!res.ok) {
        // Transient upstream trouble must not read as "illegal deck".
        throw new Error(`Scryfall ${res.status} checking ${id} — retry the test`);
      }
      const card = (await res.json()) as { legalities?: Record<string, string> };
      if (card.legalities?.standard !== "legal") {
        notLegal.push(`${id} standard=${card.legalities?.standard ?? "missing"}`);
      }
      await new Promise((r) => setTimeout(r, 150));
    }
    expect(notLegal).toEqual([]);
  }, 60_000);
});
