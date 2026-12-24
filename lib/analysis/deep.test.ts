import { describe, expect, it } from "vitest";
import {
  compareToMeta,
  scoreCurveHealth,
  scoreWinCondition,
  type DeckCardDeepInput,
} from "./deep";
import type { MetaArchetype } from "@/content/meta/types";

function card(
  name: string,
  count: number,
  extra: Partial<DeckCardDeepInput> = {},
): DeckCardDeepInput {
  return { name, count, ...extra };
}

const ARCHETYPES: MetaArchetype[] = [
  {
    slug: "test-aggro",
    name: "Test Aggro",
    game: "mtg",
    format: "standard",
    sharePercent: 12.5,
    asOf: "2026-12-24",
    source: "fixture",
    cards: [
      { name: "Lightning Bolt", count: 4 },
      { name: "Monastery Swiftspear", count: 4 },
      { name: "Mountain", count: 4 },
    ],
  },
  {
    slug: "test-control",
    name: "Test Control",
    game: "mtg",
    format: "standard",
    sharePercent: 8,
    asOf: "2026-12-24",
    source: "fixture",
    cards: [
      { name: "Counterspell", count: 4 },
      { name: "Wrath of God", count: 4 },
    ],
  },
  {
    slug: "test-dragapult",
    name: "Test Dragapult",
    game: "pokemon",
    format: "standard",
    sharePercent: 9.6,
    asOf: "2026-12-24",
    source: "fixture",
    cards: [
      { name: "Dreepy", count: 4 },
      { name: "Ultra Ball", count: 4 },
    ],
  },
];

describe("compareToMeta", () => {
  it("picks the closest archetype by copy-weighted overlap", () => {
    const deck = [
      card("Counterspell", 4),
      card("Wrath of God", 4),
      card("Lightning Bolt", 4),
    ];
    const match = compareToMeta("mtg", "standard", deck, ARCHETYPES);
    expect(match?.archetype.slug).toBe("test-control");
    expect(match?.overlapPercent).toBe(100);
  });

  it("computes partial overlap across archetypes", () => {
    const deck = [card("Lightning Bolt", 4), card("Forest", 60)];
    const match = compareToMeta("mtg", "standard", deck, ARCHETYPES);
    expect(match?.archetype.slug).toBe("test-aggro");
    // 4 of 12 archetype copies matched
    expect(match?.overlapPercent).toBe(33);
  });

  it("breaks ties by share (first in a share-sorted pool)", () => {
    // Deck matches nothing in either MTG archetype → both 0%; the pool is
    // share-sorted by the caller, and strict > keeps the first (bigger) one.
    const match = compareToMeta("mtg", "standard", [card("Island", 60)], ARCHETYPES);
    expect(match?.archetype.slug).toBe("test-aggro");
    expect(match?.overlapPercent).toBe(0);
  });

  it("suggests only the copies the deck is missing, biggest deficit first", () => {
    const deck = [card("Lightning Bolt", 2), card("Monastery Swiftspear", 4)];
    const match = compareToMeta("mtg", "standard", deck, ARCHETYPES);
    expect(match?.archetype.slug).toBe("test-aggro");
    expect(match?.upgrades).toEqual([
      { name: "Mountain", deficit: 4 },
      { name: "Lightning Bolt", deficit: 2 },
    ]);
    expect(match?.upgradesTotal).toBe(2);
  });

  it("matches names case- and space-insensitively", () => {
    const deck = [card("  lightning bolt ", 4)];
    const match = compareToMeta("mtg", "standard", deck, ARCHETYPES);
    expect(match?.overlapPercent).toBe(33);
  });

  it("returns null when the snapshot has no pool for the format", () => {
    expect(compareToMeta("mtg", "pioneer", [card("Lightning Bolt", 4)], ARCHETYPES)).toBeNull();
    expect(compareToMeta("mtg", "standard", [], [])).toBeNull();
  });

  it("never suggests upgrades when the deck already matches", () => {
    const deck = [
      card("Lightning Bolt", 4),
      card("Monastery Swiftspear", 4),
      card("Mountain", 4),
    ];
    const match = compareToMeta("mtg", "standard", deck, ARCHETYPES);
    expect(match?.upgradesTotal).toBe(0);
    expect(match?.upgrades).toEqual([]);
  });

  it("caps the upgrade list at 6 and reports the true total", () => {
    const big: MetaArchetype = {
      ...ARCHETYPES[0],
      slug: "big",
      cards: Array.from({ length: 10 }, (_, i) => ({ name: `Card ${i}`, count: 4 })),
    };
    const match = compareToMeta("mtg", "standard", [], [big]);
    expect(match?.upgrades).toHaveLength(6);
    expect(match?.upgradesTotal).toBe(10);
  });
});

describe("scoreWinCondition — MTG", () => {
  const healthy = [
    card("Llanowar Elves", 4, { subtitle: "Creature — Elf Druid", cmc: 1 }),
    card("Grizzly Bears", 4, { subtitle: "Creature — Bear", cmc: 2 }),
    card("Air Elemental", 8, { subtitle: "Creature — Elemental", cmc: 4 }),
    card("Colossal Dreadmaw", 4, { subtitle: "Creature — Dinosaur", cmc: 6 }),
    card("Forest", 24, { subtitle: "Basic Land", cmc: 0 }),
  ];

  it("passes threats, closing power and redundancy on a real deck", () => {
    const result = scoreWinCondition("mtg", healthy);
    expect(result.score).toBe(100);
    expect(result.checks.every((c) => c.pass)).toBe(true);
  });

  it("fails when the deck has no creatures", () => {
    const result = scoreWinCondition("mtg", [
      card("Divination", 20, { subtitle: "Sorcery", cmc: 3 }),
      card("Island", 40, { subtitle: "Basic Land", cmc: 0 }),
    ]);
    expect(result.checks.find((c) => c.label === "Threats")?.pass).toBe(false);
    expect(result.score).toBeLessThan(100);
  });

  it("accepts a low-curve aggro plan as a way to close", () => {
    const aggro = [
      card("Goblin Piker", 16, { subtitle: "Creature — Goblin", cmc: 2 }),
      card("Lightning Bolt", 16, { subtitle: "Instant", cmc: 1 }),
      card("Mountain", 28, { subtitle: "Basic Land", cmc: 0 }),
    ];
    const result = scoreWinCondition("mtg", aggro);
    expect(result.checks.find((c) => c.label === "A way to close")?.pass).toBe(true);
    expect(result.checks.find((c) => c.label === "Redundancy")?.pass).toBe(true);
  });

  it("fails the close check on a deck with no top end and no cheap density", () => {
    const clunky = [
      card("Big Dumb Creature", 4, { subtitle: "Creature — Beast", cmc: 4 }),
      card("Big Dumb Creature 2", 4, { subtitle: "Creature — Beast", cmc: 4 }),
      card("Medium Spell", 4, { subtitle: "Sorcery", cmc: 4 }),
      card("Medium Spell 2", 4, { subtitle: "Sorcery", cmc: 3 }),
      card("Forest", 24, { subtitle: "Basic Land", cmc: 0 }),
    ];
    const result = scoreWinCondition("mtg", clunky);
    expect(result.checks.find((c) => c.label === "A way to close")?.pass).toBe(false);
  });
});

describe("scoreWinCondition — Pokémon", () => {
  const healthy = [
    card("Dreepy", 4, { subtitle: "Pokémon — Basic" }),
    card("Dragapult ex", 4, { subtitle: "Pokémon — Stage 2 — ex" }),
    card("Bibarel", 4, { subtitle: "Pokémon — Stage 1" }),
    card("Boss's Orders", 4, { subtitle: "Trainer — Supporter" }),
    card("Lightning Energy", 12, { subtitle: "Energy — Basic" }),
  ];

  it("scores a real attacker line at 100", () => {
    const result = scoreWinCondition("pokemon", healthy);
    expect(result.score).toBe(100);
  });

  it("fails when the deck has no Pokémon", () => {
    const result = scoreWinCondition("pokemon", [
      card("Professor's Research", 20, { subtitle: "Trainer — Supporter" }),
      card("Lightning Energy", 40, { subtitle: "Energy — Basic" }),
    ]);
    expect(result.checks.find((c) => c.label === "Attackers")?.pass).toBe(false);
  });

  it("fails heavy hitters when everything is a basic", () => {
    const result = scoreWinCondition("pokemon", [
      card("Meowth", 20, { subtitle: "Pokémon — Basic" }),
      card("Lightning Energy", 40, { subtitle: "Energy — Basic" }),
    ]);
    expect(result.checks.find((c) => c.label === "Heavy hitters")?.pass).toBe(false);
  });
});

describe("scoreCurveHealth — MTG", () => {
  it("passes a balanced 24-land deck", () => {
    const deck = [
      card("One Drop", 12, { subtitle: "Creature", cmc: 1 }),
      card("Two Drop", 12, { subtitle: "Creature", cmc: 2 }),
      card("Three Drop", 8, { subtitle: "Creature", cmc: 3 }),
      card("Finisher", 4, { subtitle: "Creature", cmc: 6 }),
      card("Forest", 24, { subtitle: "Basic Land", cmc: 0 }),
    ];
    const result = scoreCurveHealth("mtg", deck);
    expect(result.score).toBe(100);
  });

  it("fails a greedy mana base outside 33–47% lands", () => {
    const deck = [
      card("One Drop", 24, { subtitle: "Creature", cmc: 1 }),
      card("Forest", 10, { subtitle: "Basic Land", cmc: 0 }),
    ];
    const result = scoreCurveHealth("mtg", deck);
    expect(result.checks.find((c) => c.label === "Mana base")?.pass).toBe(false);
  });

  it("fails when there are no early plays", () => {
    const deck = [
      card("Big Spell", 8, { subtitle: "Sorcery", cmc: 6 }),
      card("Big Spell 2", 8, { subtitle: "Sorcery", cmc: 7 }),
      card("Forest", 32, { subtitle: "Basic Land", cmc: 0 }),
    ];
    const result = scoreCurveHealth("mtg", deck);
    expect(result.checks.find((c) => c.label === "Early plays")?.pass).toBe(false);
    expect(result.checks.find((c) => c.label === "Top-end balance")?.pass).toBe(false);
  });
});

describe("scoreCurveHealth — Pokémon", () => {
  it("passes a deck with a healthy energy and trainer split", () => {
    const deck = [
      ...Array.from({ length: 16 }, (_, i) => card(`Mon ${i}`, 1, { subtitle: "Pokémon — Basic" })),
      card("Boss's Orders", 8, { subtitle: "Trainer — Supporter" }),
      card("Ultra Ball", 8, { subtitle: "Trainer — Item" }),
      card("Judge", 12, { subtitle: "Trainer — Supporter" }),
      card("Lightning Energy", 16, { subtitle: "Energy — Basic" }),
    ];
    const result = scoreCurveHealth("pokemon", deck);
    expect(result.score).toBe(100);
  });

  it("fails an energy-glutted deck", () => {
    const deck = [
      ...Array.from({ length: 10 }, (_, i) => card(`Mon ${i}`, 1, { subtitle: "Pokémon — Basic" })),
      card("Ultra Ball", 10, { subtitle: "Trainer — Item" }),
      card("Lightning Energy", 40, { subtitle: "Energy — Basic" }),
    ];
    const result = scoreCurveHealth("pokemon", deck);
    expect(result.checks.find((c) => c.label === "Energy line")?.pass).toBe(false);
  });
});
