// Structured failure contract (NDA-395): one per-card checker feeds deck
// validation AND the builder's add-time surfacing — assert the shared path.
import { describe, expect, it } from "vitest";

import { cardFormatIssue, validateDeck, type DeckCardInput } from "./index";

const mtgCard = (extra: Partial<DeckCardInput> = {}): DeckCardInput => ({
  id: "c1",
  name: "Skullclamp",
  count: 1,
  set: "msc",
  ...extra,
});

describe("cardFormatIssue (the shared per-card checker)", () => {
  it("returns an issue with id, name, set detail for a not-legal printing", () => {
    const issue = cardFormatIssue(
      "mtg",
      mtgCard({ legalities: { standard: "not_legal", modern: "legal" } }),
      "standard",
    );
    expect(issue).toEqual({
      rule: "format-legality",
      message: "Not Standard-legal: Skullclamp (set msc).",
      cardId: "c1",
      cardName: "Skullclamp",
      detail: "set msc → not_legal in standard",
    });
    // Same check passes in a format where it IS legal.
    expect(
      cardFormatIssue(
        "mtg",
        mtgCard({ legalities: { standard: "not_legal", modern: "legal" } }),
        "modern",
      ),
    ).toBeNull();
  });

  it("stays permissive without captured data (legacy saves)", () => {
    expect(cardFormatIssue("mtg", mtgCard(), "standard")).toBeNull();
    expect(
      cardFormatIssue("mtg", mtgCard({ standardLegal: false }), "standard"),
    ).toEqual({
      rule: "format-legality",
      message: "Not Standard-legal: Skullclamp (set msc).",
      cardId: "c1",
      cardName: "Skullclamp",
      detail: "set msc → not_legal in standard",
    });
    expect(
      cardFormatIssue("mtg", mtgCard({ standardLegal: true }), "standard"),
    ).toBeNull();
  });

  it("Pokémon: rotated mark yields the window detail; energy and no-mark stay legal", () => {
    const rotated = cardFormatIssue(
      "pokemon",
      { id: "p1", name: "Charizard ex", regulationMark: "G" },
      "standard",
    );
    expect(rotated).toEqual({
      rule: "format-legality",
      message:
        "Not Standard-legal: Charizard ex (regulation mark G has rotated out).",
      cardId: "p1",
      cardName: "Charizard ex",
      detail: "regulation mark G outside window H, I, J",
    });
    expect(
      cardFormatIssue(
        "pokemon",
        { id: "p2", name: "Basic Fire", basicEnergy: true },
        "standard",
      ),
    ).toBeNull();
    expect(
      cardFormatIssue("pokemon", { id: "p3", name: "Mew" }, "standard"),
    ).toBeNull();
    expect(
      cardFormatIssue(
        "pokemon",
        { id: "p4", name: "Dragapult ex", regulationMark: "H" },
        "standard",
      ),
    ).toBeNull();
  });

  it("deck validation and the checker agree (one source of truth)", () => {
    const bad = mtgCard({ legalities: { standard: "not_legal" } });
    const viaDeck = validateDeck("mtg", [
      bad,
      mtgCard({ id: "x", name: "Island", count: 59, basicLand: true }),
    ]).filter((i) => i.rule === "format-legality");
    expect(viaDeck).toHaveLength(1);
    expect(viaDeck[0]).toEqual(cardFormatIssue("mtg", bad, "standard")!);
  });

  it("deck-level rules carry no card; copies carry the grouped name only", () => {
    const sizeIssue = validateDeck("mtg", [mtgCard()]).find(
      (i) => i.rule === "deck-size",
    )!;
    expect(sizeIssue.cardId).toBeUndefined();
    expect(sizeIssue.cardName).toBeUndefined();
    const copies = validateDeck("pokemon", [
      { id: "a", name: "Pikachu", count: 3 },
      { id: "b", name: "Pikachu", count: 2 },
      { id: "e", name: "Lightning Energy", count: 55, basicEnergy: true },
    ]).find((i) => i.rule === "copies")!;
    expect(copies.cardName).toBe("Pikachu");
    expect(copies.cardId).toBeUndefined(); // grouped across printings
  });
});
