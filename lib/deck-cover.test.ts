import { describe, expect, it } from "vitest";
import { pickCoverCards } from "@/lib/deck-cover";

const image = (n: string) => `https://cards.scryfall.io/small/${n}.jpg`;

describe("pickCoverCards", () => {
  it("skips lands and Energy and orders ex, Pokémon, then Trainers", () => {
    const picked = pickCoverCards([
      { id: "land", subtitle: "Basic Land — Swamp", count: 20, image: image("a") },
      { id: "energy", subtitle: "Energy — Basic", count: 12, image: image("b") },
      { id: "trainer", subtitle: "Trainer — Item", count: 4, image: image("c") },
      { id: "basic", subtitle: "Pokémon — Basic", count: 4, image: image("d") },
      { id: "ex", subtitle: "Pokémon — Stage 2 — ex", count: 2, image: image("e") },
    ]);
    expect(picked.map((c) => c.id)).toEqual(["ex", "basic", "trainer"]);
  });

  it("drops images that are not on a known card host", () => {
    const picked = pickCoverCards([
      { id: "tracker", count: 4, image: "https://example.com/pixel.png" },
      { id: "ok", count: 1, image: image("a") },
    ]);
    expect(picked.map((c) => c.id)).toEqual(["ok"]);
  });

  it("returns at most four", () => {
    const cards = ["a", "b", "c", "d", "e"].map((id) => ({
      id,
      count: 1,
      image: image(id),
    }));
    expect(pickCoverCards(cards)).toHaveLength(4);
  });
});
