import { describe, it, expect } from "vitest";
import { validateDeckInput } from "./decks";

const validCard = {
  id: "abc",
  name: "Sol Ring",
  count: 1,
  subtitle: "Artifact",
  cmc: 1,
  image: "https://cards.scryfall.io/small/front/x.jpg",
  basicLand: false,
  standardLegal: true,
  basicEnergy: false,
};

const valid = { name: "My Deck", game: "mtg", cards: [validCard] };

describe("validateDeckInput (server-action trust boundary)", () => {
  it("accepts a valid payload", () => {
    const result = validateDeckInput(valid);
    expect(result).toEqual({ ok: true, data: { ...valid, format: "standard" } });
  });

  it("drops a card image that is not on an allowed host, keeping the card", () => {
    const card = { ...validCard, image: "https://tracker.example.com/p.gif" };
    const result = validateDeckInput({ ...valid, cards: [card] });
    expect(result.ok && result.data.cards[0]).toEqual({ ...validCard, image: undefined });
    expect(card.image).toBe("https://tracker.example.com/p.gif");
  });

  it("trims the deck name", () => {
    const result = validateDeckInput({ ...valid, name: "  My Deck  " });
    expect(result).toEqual({
      ok: true,
      data: { ...valid, name: "My Deck", format: "standard" },
    });
  });

  it("rejects an unknown format", () => {
    expect(validateDeckInput({ ...valid, format: "vintage" }).ok).toBe(false);
    expect(validateDeckInput({ ...valid, game: "pokemon", format: "modern" }).ok).toBe(false);
    expect(validateDeckInput({ ...valid, format: "pioneer" }).ok).toBe(true);
  });

  it("rejects non-objects", () => {
    expect(validateDeckInput(null).ok).toBe(false);
    expect(validateDeckInput("nope").ok).toBe(false);
    expect(validateDeckInput(undefined).ok).toBe(false);
  });

  it("rejects a missing or overlong name", () => {
    expect(validateDeckInput({ ...valid, name: "" }).ok).toBe(false);
    expect(validateDeckInput({ ...valid, name: " ".repeat(5) }).ok).toBe(false);
    expect(validateDeckInput({ ...valid, name: "x".repeat(101) }).ok).toBe(
      false,
    );
  });

  it("rejects an unknown game", () => {
    expect(validateDeckInput({ ...valid, game: "yu-gi-oh" }).ok).toBe(false);
  });

  it("rejects empty or oversized card lists", () => {
    expect(validateDeckInput({ ...valid, cards: [] }).ok).toBe(false);
    const tooMany = Array.from({ length: 201 }, (_, i) => ({
      ...validCard,
      id: `c${i}`,
    }));
    expect(validateDeckInput({ ...valid, cards: tooMany }).ok).toBe(false);
  });

  it("rejects invalid card entries", () => {
    expect(validateDeckInput({ ...valid, cards: [{ ...validCard, count: 0 }] }).ok).toBe(false);
    expect(validateDeckInput({ ...valid, cards: [{ ...validCard, count: 1.5 }] }).ok).toBe(false);
    expect(validateDeckInput({ ...valid, cards: [{ ...validCard, count: 1000 }] }).ok).toBe(false);
    expect(validateDeckInput({ ...valid, cards: [{ ...validCard, id: "" }] }).ok).toBe(false);
    expect(validateDeckInput({ ...valid, cards: [{ ...validCard, name: "" }] }).ok).toBe(false);
    expect(validateDeckInput({ ...valid, cards: [{ ...validCard, standardLegal: "yes" }] }).ok).toBe(false);
    expect(validateDeckInput({ ...valid, cards: [{ ...validCard, cmc: -1 }] }).ok).toBe(false);
    expect(validateDeckInput({ ...valid, cards: [null] }).ok).toBe(false);
  });

  it("accepts cards with only the required fields", () => {
    const minimal = {
      ...valid,
      cards: [{ id: "x", name: "Pikachu", count: 4 }],
    };
    expect(validateDeckInput(minimal).ok).toBe(true);
  });
});
