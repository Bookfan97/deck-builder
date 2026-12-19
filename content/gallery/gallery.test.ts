import { describe, it, expect } from "vitest";
import { galleryDecks } from "./index";
import { validateDeck } from "@/lib/validation";

// ADR 0001 task 1 / AC-4: every gallery deck must pass the existing
// Standard legality engine, and Magic cards are re-checked LIVE against
// Scryfall so a deck can never ship on stale stored flags. Pokémon cards
// have no external legality API (TCGdex has none; the engine enforces
// size/copy rules plus the regulation-mark window, NDA-311), so they get
// a LIVE existence check against TCGdex instead — a dead id or a renamed
// printing fails CI here.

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

  it("every Pokémon card exists right now (live TCGdex check)", async () => {
    const pokeDecks = galleryDecks.filter((d) => d.game === "pokemon");
    expect(pokeDecks.length).toBeGreaterThan(0);

    const uniqueIds = [...new Set(pokeDecks.flatMap((d) => d.cards.map((c) => c.id)))];
    expect(uniqueIds.length).toBeGreaterThan(0);

    const missing: string[] = [];
    // TCGdex multi-value filter (id=eq:a|b) batches ~15 ids per request;
    // upstream outages retry before counting as a failure, a genuinely
    // missing id still fails below.
    for (let i = 0; i < uniqueIds.length; i += 15) {
      const chunk = uniqueIds.slice(i, i + 15);
      const q = `id=eq:${chunk.join("|")}`;
      let body: Array<{ id: string }> | null = null;
      for (let attempt = 1; attempt <= 4 && !body; attempt++) {
        const res = await fetch(
          `https://api.tcgdex.net/v2/en/cards?${q}`,
          { headers: HEADERS },
        );
        if (res.ok) body = (await res.json()) as Array<{ id: string }>;
        else await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
      if (!body) throw new Error("TCGdex kept failing — retry the test");
      const found = new Set(body.map((c) => c.id));
      missing.push(...chunk.filter((id) => !found.has(id)));
      await new Promise((r) => setTimeout(r, 400));
    }
    expect(missing).toEqual([]);
  }, 60_000);
});
