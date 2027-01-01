import { describe, expect, it, vi } from "vitest";

const row = {
  id: "00000000-0000-4000-8000-000000000000",
  cards: [
    { id: "a", name: "A", count: 1, image: "https://tracker.example.com/p.gif" },
    { id: "b", name: "B", count: 1, image: "https://assets.tcgdex.net/en/x.png" },
  ],
};

vi.mock("@/db", () => ({
  getDb: () => ({
    select: () => ({
      from: () => ({ where: () => ({ limit: () => Promise.resolve([row]) }) }),
    }),
  }),
}));

describe("getDeck", () => {
  it("drops disallowed card images from rows already stored", async () => {
    const { getDeck } = await import("./decks");
    const deck = await getDeck(row.id);
    expect(deck?.cards.map((c) => c.image)).toEqual([
      undefined,
      "https://assets.tcgdex.net/en/x.png",
    ]);
  });
});
