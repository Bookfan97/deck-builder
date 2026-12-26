import { describe, it, expect } from "vitest";
import { validateDeck, type DeckCardInput } from "./index";

function card(
  name: string,
  count: number,
  extra: Partial<DeckCardInput> = {},
): DeckCardInput {
  return { id: name, name, count, ...extra };
}

describe("validateDeck — MTG Standard", () => {
  it("accepts a legal 60-card deck with 4-ofs and basic lands", () => {
    const deck = [
      card("Lightning Bolt", 4),
      card("Sol Ring", 4),
      card("Counterspell", 4),
      card("Island", 48, { basicLand: true }),
    ];
    expect(validateDeck("mtg", deck)).toEqual([]);
  });

  it("flags a deck under 60 cards with the missing count", () => {
    const issues = validateDeck("mtg", [card("Lightning Bolt", 4)]);
    expect(issues).toEqual([
      { rule: "deck-size", message: "Deck needs 56 more cards (minimum 60)." },
    ]);
  });

  it("flags more than 4 copies of the same name across printings", () => {
    const deck = [
      card("Lightning Bolt", 2),
      { ...card("Lightning Bolt", 3), id: "other-print" },
      card("Island", 55, { basicLand: true }),
    ];
    const issues = validateDeck("mtg", deck);
    expect(issues).toEqual([
      {
        rule: "copies",
        message:
          "4-copy limit exceeded: Lightning Bolt has 5 copies (maximum 4).",
        cardName: "Lightning Bolt",
      },
    ]);
  });

  it("exempts basic lands from the copy limit", () => {
    const deck = [card("Island", 60, { basicLand: true })];
    expect(validateDeck("mtg", deck)).toEqual([]);
  });

  it("flags cards that are not Standard-legal", () => {
    const deck = [
      card("Lightning Bolt", 4, { standardLegal: true }),
      card("Black Lotus", 4, { standardLegal: false }),
      card("Island", 52, { basicLand: true }),
    ];
    const issues = validateDeck("mtg", deck);
    expect(issues).toEqual([
      {
        rule: "format-legality",
        message: "Not Standard-legal: Black Lotus.",
        cardId: "Black Lotus",
        cardName: "Black Lotus",
        detail: "set unknown → not_legal in standard",
      },
    ]);
  });

  it("checks legality against the selected format", () => {
    const bolt = card("Lightning Bolt", 4, {
      legalities: { standard: "not_legal", modern: "legal", pioneer: "legal" },
    });
    const lands = card("Island", 56, { basicLand: true });

    expect(validateDeck("mtg", [bolt, lands], "modern")).toEqual([]);
    expect(validateDeck("mtg", [bolt, lands], "pioneer")).toEqual([]);
    expect(validateDeck("mtg", [bolt, lands], "standard")).toEqual([
      {
        rule: "format-legality",
        message: "Not Standard-legal: Lightning Bolt.",
        cardId: "Lightning Bolt",
        cardName: "Lightning Bolt",
        detail: "set unknown → not_legal in standard",
      },
    ]);
  });

  it("is permissive for cards stored without legalities (pre-format decks)", () => {
    const deck = [card("Sol Ring", 4), card("Island", 56, { basicLand: true })];
    expect(validateDeck("mtg", deck, "modern")).toEqual([]);
  });
});

describe("validateDeck — Pokémon Standard", () => {
  it("accepts a legal 60-card deck with 4-ofs and basic Energy", () => {
    const deck = [
      card("Pikachu", 4),
      card("Lightning Energy", 48, { basicEnergy: true }),
      card("Rare Candy", 4),
      card("Switch", 4),
    ];
    expect(validateDeck("pokemon", deck)).toEqual([]);
  });

  it("flags a deck under 60 cards", () => {
    const issues = validateDeck("pokemon", [card("Pikachu", 4)]);
    expect(issues).toEqual([
      { rule: "deck-size", message: "Deck needs 56 more cards (exactly 60)." },
    ]);
  });

  it("flags a deck over 60 cards", () => {
    const deck = [
      card("Pikachu", 4),
      card("Fire Energy", 58, { basicEnergy: true }),
    ];
    const issues = validateDeck("pokemon", deck);
    expect(issues).toEqual([
      {
        rule: "deck-size",
        message: "Deck has 2 cards over the 60-card limit.",
      },
    ]);
  });

  it("flags more than 4 copies by name across printings", () => {
    const deck = [
      card("Pikachu", 2),
      { ...card("Pikachu", 3), id: "basep-1" },
      card("Lightning Energy", 55, { basicEnergy: true }),
    ];
    const issues = validateDeck("pokemon", deck);
    expect(issues).toEqual([
      {
        rule: "copies",
        message: "4-copy limit exceeded: Pikachu has 5 copies (maximum 4).",
        cardName: "Pikachu",
      },
    ]);
  });

  it("exempts basic Energy from the copy limit", () => {
    const deck = [card("Fire Energy", 60, { basicEnergy: true })];
    expect(validateDeck("pokemon", deck)).toEqual([]);
  });

  it("flags cards whose regulation mark has rotated out (NDA-311)", () => {
    const deck = [
      card("Old Pikachu", 4, { regulationMark: "G" }),
      card("Lightning Energy", 56, { basicEnergy: true }),
    ];
    const issues = validateDeck("pokemon", deck);
    expect(issues).toEqual([
      {
        rule: "format-legality",
        message:
          "Not Standard-legal: Old Pikachu (regulation mark G has rotated out).",
        cardId: "Old Pikachu",
        cardName: "Old Pikachu",
        detail: "regulation mark G outside window H, I, J",
      },
    ]);
  });

  it("accepts cards carrying the current H, I, or J marks", () => {
    const deck = [
      card("Pikachu ex", 4, { regulationMark: "H" }),
      card("Supporter", 4, { regulationMark: "i" }),
      card("Item", 4, { regulationMark: "J" }),
      card("Lightning Energy", 48, { basicEnergy: true }),
    ];
    expect(validateDeck("pokemon", deck)).toEqual([]);
  });

  it("stays permissive when no mark was captured (old saves, missing field)", () => {
    const deck = [
      card("Legacy Card", 4),
      card("Water Energy", 56, { basicEnergy: true }),
    ];
    expect(validateDeck("pokemon", deck)).toEqual([]);
  });
});
