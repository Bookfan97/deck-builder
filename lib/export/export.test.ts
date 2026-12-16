import { describe, it, expect } from "vitest";
import { exportMtgText, exportPokemonText, exportJson } from "./index";
import { parseMtg, parsePokemon } from "@/lib/import";
import type { StoredCard } from "@/lib/decks";

function card(partial: Partial<StoredCard> & { id: string; name: string; count: number }): StoredCard {
  return partial;
}

describe("exportMtgText", () => {
  it("emits qty name (SET) collector lines with foil markers", () => {
    const text = exportMtgText([
      card({ id: "a", name: "Lightning Bolt", count: 4, set: "M11", collectorNumber: "146" }),
      card({ id: "b", name: "Sol Ring", count: 2, foil: true }),
      card({ id: "c", name: "Fire // Ice", count: 1, set: "MH3", collectorNumber: "45" }),
    ]);
    expect(text).toBe(
      ["4 Lightning Bolt (M11) 146", "2 Sol Ring *F*", "1 Fire // Ice (MH3) 45"].join("\n"),
    );
  });

  it("round-trips through the MTG parser", () => {
    const original = [
      card({ id: "a", name: "Lightning Bolt", count: 4, set: "M11", collectorNumber: "146" }),
      card({ id: "b", name: "Sol Ring", count: 2, foil: true }),
      card({ id: "c", name: "Fire // Ice", count: 1, set: "MH3", collectorNumber: "45" }),
      card({ id: "d", name: "Giant Growth", count: 1 }),
    ];
    const parsed = parseMtg(exportMtgText(original));
    expect(parsed.unmatched).toEqual([]);
    expect(parsed.cards).toEqual(
      original.map((c) => ({
        name: c.name,
        count: c.count,
        set: c.set,
        collectorNumber: c.collectorNumber,
        foil: c.foil ?? false,
        section: "main",
      })),
    );
  });
});

describe("exportPokemonText", () => {
  it("emits PTCGL sections with a Total Cards trailer", () => {
    const text = exportPokemonText([
      card({ id: "a", name: "Chien-Pao ex", count: 3, subtitle: "Pokémon — Basic", set: "PAL", collectorNumber: "61" }),
      card({ id: "b", name: "Ultra Ball", count: 4, subtitle: "Trainer — Item", set: "SVI", collectorNumber: "196" }),
      card({ id: "c", name: "Water Energy", count: 40, subtitle: "Energy — Basic" }),
    ]);
    expect(text).toBe(
      [
        "Pokémon: 3",
        "3 Chien-Pao ex PAL 61",
        "Trainer: 4",
        "4 Ultra Ball SVI 196",
        "Energy: 40",
        "40 Water Energy",
        "Total Cards: 47",
      ].join("\n"),
    );
  });

  it("round-trips through the Pokémon parser", () => {
    const original = [
      card({ id: "a", name: "Chien-Pao ex", count: 3, subtitle: "Pokémon — Basic", set: "PAL", collectorNumber: "61" }),
      card({ id: "b", name: "Frigibax", count: 2, subtitle: "Pokémon — Basic", set: "PAL", collectorNumber: "57", foil: true }),
      card({ id: "c", name: "Ultra Ball", count: 4, subtitle: "Trainer — Item", set: "SVI", collectorNumber: "196" }),
      card({ id: "d", name: "Water Energy", count: 40, subtitle: "Energy — Basic" }),
    ];
    const parsed = parsePokemon(exportPokemonText(original));
    expect(parsed.unmatched).toEqual([]);
    expect(parsed.declaredTotal).toBe(49);
    expect(parsed.cards).toEqual(
      original.map((c) => ({
        name: c.name,
        count: c.count,
        set: c.set,
        collectorNumber: c.collectorNumber,
        foil: c.foil ?? false,
        section: "main",
      })),
    );
  });

  it("buckets unknown sections as Trainer so no card is dropped", () => {
    const text = exportPokemonText([card({ id: "x", name: "Weird", count: 1, subtitle: undefined })]);
    expect(text).toContain("Trainer: 1");
    expect(text).toContain("Total Cards: 1");
  });
});

describe("exportJson", () => {
  it("wraps deck metadata with the cards", () => {
    const json = JSON.parse(
      exportJson({ name: "Test", game: "mtg", cards: [card({ id: "a", name: "Bolt", count: 4 })] }),
    );
    expect(json).toEqual({
      name: "Test",
      game: "mtg",
      cards: [{ id: "a", name: "Bolt", count: 4 }],
    });
  });
});
