import { describe, expect, it } from "vitest";
import { learnGames, findLesson } from "./index";
import { findGalleryDeck } from "../gallery";

describe("learn content", () => {
  it("has unique lesson slugs per game", () => {
    for (const g of learnGames) {
      const slugs = g.lessons.map((l) => l.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });

  it("points starter slugs at real gallery decks of the same game", () => {
    for (const g of learnGames) {
      for (const slug of g.starterSlugs) {
        const deck = findGalleryDeck(slug);
        expect(deck, slug).toBeDefined();
        expect(deck?.game).toBe(g.game);
      }
    }
  });

  it("resolves lessons and rejects unknown slugs", () => {
    expect(findLesson("mtg", "combat")).toBeDefined();
    expect(findLesson("mtg", "nope")).toBeUndefined();
    expect(findLesson("yugioh", "combat")).toBeUndefined();
  });

  it("has a glossary per game and never shadows the glossary route with a lesson", () => {
    for (const g of learnGames) {
      expect(g.glossary.length).toBeGreaterThan(5);
      expect(g.lessons.some((l) => l.slug === "glossary")).toBe(false);
    }
  });
});
