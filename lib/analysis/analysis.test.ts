import { describe, it, expect } from "vitest";
import { analyzeDeck, type AnalysisCardInput } from "./index";

function card(
  name: string,
  count: number,
  extra: Partial<AnalysisCardInput> = {},
): AnalysisCardInput {
  return { name, count, ...extra };
}

describe("analyzeDeck — MTG", () => {
  it("buckets cards by mana cost, capping at 7+", () => {
    const { curve } = analyzeDeck("mtg", [
      card("Island", 20, { cmc: 0, typeLine: "Basic Land" }),
      card("Sol Ring", 4, { cmc: 1, typeLine: "Artifact" }),
      card("Counterspell", 4, { cmc: 2, typeLine: "Instant" }),
      card("Divination", 4, { cmc: 4, typeLine: "Sorcery" }),
      card("Ulamog", 4, { cmc: 10, typeLine: "Legendary Creature" }),
    ]);
    expect(curve).toEqual([
      { label: "0", count: 20 },
      { label: "1", count: 4 },
      { label: "2", count: 4 },
      { label: "3", count: 0 },
      { label: "4", count: 4 },
      { label: "5", count: 0 },
      { label: "6", count: 0 },
      { label: "7+", count: 4 },
    ]);
  });

  it("balances by type, first match wins (Artifact Creature → Creature)", () => {
    const { balance } = analyzeDeck("mtg", [
      card("Island", 20, { typeLine: "Basic Land" }),
      card("Ornithopter", 4, { typeLine: "Artifact Creature" }),
      card("Lightning Bolt", 4, { typeLine: "Instant" }),
      card("Doom Blade", 4, { typeLine: "Instant // Sorcery" }),
      card("Weird Card", 4, { typeLine: "Tribal Conspiracy" }),
    ]);
    expect(balance).toEqual([
      { label: "Land", count: 20 },
      { label: "Instant", count: 8 },
      { label: "Creature", count: 4 },
      { label: "Other", count: 4 },
    ]);
  });
});

describe("analyzeDeck — Pokémon", () => {
  it("has no curve and balances by supertype, sorted by count", () => {
    const { curve, balance } = analyzeDeck("pokemon", [
      card("Pikachu", 12, { supertype: "Pokémon" }),
      card("Switch", 8, { supertype: "Trainer" }),
      card("Fire Energy", 40, { supertype: "Energy" }),
    ]);
    expect(curve).toBeNull();
    expect(balance).toEqual([
      { label: "Energy", count: 40 },
      { label: "Pokémon", count: 12 },
      { label: "Trainer", count: 8 },
    ]);
  });

  it("groups an empty deck into empty bars", () => {
    expect(analyzeDeck("pokemon", [])).toEqual({ curve: null, balance: [] });
  });
});
