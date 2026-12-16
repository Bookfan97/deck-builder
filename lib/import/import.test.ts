import { describe, it, expect } from "vitest";
import { parseMtg, parsePokemon, sniffAndParse } from "./index";

describe("parseMtg — leniency contract (XMage/Cockatrice)", () => {
  it("parses all quantity forms", () => {
    const { cards, unmatched } = parseMtg(
      [
        "4 Lightning Bolt",
        "4x Counterspell",
        "x4 Sol Ring",
        "(2) Doom Blade",
        "[3] Ponder",
        "2* Opt",
        "Giant Growth", // bare name = 1
      ].join("\n"),
    );
    expect(unmatched).toEqual([]);
    expect(cards.map((c) => [c.name, c.count])).toEqual([
      ["Lightning Bolt", 4],
      ["Counterspell", 4],
      ["Sol Ring", 4],
      ["Doom Blade", 2],
      ["Ponder", 3],
      ["Opt", 2],
      ["Giant Growth", 1],
    ]);
  });

  it("rejects quantity-after-name and '4:' forms with a reason", () => {
    const { cards, unmatched } = parseMtg(
      ["Lightning Bolt x4", "Lightning Bolt 4", "4: Name"].join("\n"),
    );
    expect(cards).toEqual([]);
    expect(unmatched).toHaveLength(3);
    expect(unmatched[0].reason).toContain("before the card name");
  });

  it("handles section headers, type headers, and comments", () => {
    const { cards } = parseMtg(
      [
        "# my deck",
        "Deck",
        "Creatures",
        "4 Grizzly Bears",
        "// note",
        "Sideboard",
        "2 Naturalize",
        "Commander",
        "1 Atraxa",
      ].join("\n"),
    );
    expect(cards.map((c) => [c.name, c.section])).toEqual([
      ["Grizzly Bears", "main"],
      ["Naturalize", "sideboard"],
      ["Atraxa", "commander"],
    ]);
  });

  it("parses set codes, collector numbers, and foil markers", () => {
    const { cards } = parseMtg(
      ["4 Lightning Bolt (M11) 146", "2 Sol Ring (SET) ABC-123 *F*", "1 Path (F) [MH3] 44"].join("\n"),
    );
    expect(cards[0]).toMatchObject({ name: "Lightning Bolt", set: "M11", collectorNumber: "146", foil: false });
    expect(cards[1]).toMatchObject({ name: "Sol Ring", set: "SET", collectorNumber: "ABC-123", foil: true });
    expect(cards[2]).toMatchObject({ name: "Path", set: "MH3", collectorNumber: "44", foil: true });
  });

  it("keeps 'Front // Back' DFC names intact", () => {
    const { cards } = parseMtg("1 Fire // Ice (MH3) 45");
    expect(cards[0].name).toBe("Fire // Ice");
  });

  it("uses a blank line as the MTGO sideboard split only in headerless lists", () => {
    const headerless = parseMtg("4 Lightning Bolt\n\n2 Naturalize");
    expect(headerless.cards.map((c) => c.section)).toEqual(["main", "sideboard"]);

    const headed = parseMtg("Deck\n4 Bolt\n\nCreatures\n2 Bear");
    expect(headed.cards.every((c) => c.section === "main")).toBe(true);
  });

  it("parses tab-separated spreadsheet rows", () => {
    const { cards } = parseMtg("4\tLightning Bolt\tM11\t146");
    expect(cards[0]).toMatchObject({ name: "Lightning Bolt", count: 4, set: "M11" });
  });
});

describe("parsePokemon — PTCGL / Limitless / legacy PTCGO", () => {
  it("parses the PTCGL canonical format with Total Cards trailer", () => {
    const result = parsePokemon(
      [
        "Pokémon: 6",
        "3 Chien-Pao ex PAL 61",
        "2 Frigibax PAL 57 PH",
        "1 Radiant Greninja ASR 20",
        "Trainer: 10",
        "4 Ultra Ball SVI 196",
        "Energy: 4",
        "4 Basic {W} Energy SVE 11",
        "Total Cards: 60",
      ].join("\n"),
    );
    expect(result.declaredTotal).toBe(60);
    expect(result.unmatched).toEqual([]);
    expect(result.cards).toEqual([
      { name: "Chien-Pao ex", count: 3, set: "PAL", collectorNumber: "61", foil: false, section: "main" },
      { name: "Frigibax", count: 2, set: "PAL", collectorNumber: "57", foil: true, section: "main" },
      { name: "Radiant Greninja", count: 1, set: "ASR", collectorNumber: "20", foil: false, section: "main" },
      { name: "Ultra Ball", count: 4, set: "SVI", collectorNumber: "196", foil: false, section: "main" },
      { name: "Basic {W} Energy", count: 4, set: "SVE", collectorNumber: "11", foil: false, section: "main" },
    ]);
  });

  it("parses the Limitless variant: no total line, plain energy names", () => {
    const result = parsePokemon(
      ["Pokémon: 1", "1 Pikachu SVI 138", "Energy: 1", "4 Water Energy"].join("\n"),
    );
    expect(result.declaredTotal).toBeUndefined();
    expect(result.unmatched).toEqual([]);
    expect(result.cards[1]).toMatchObject({ name: "Water Energy", count: 4 });
  });

  it("parses the legacy PTCGO banner format", () => {
    const result = parsePokemon(
      ["##Pokémon - 2", "* 1 Oranguru SUM 113", "* 1 Oranguru SUM 113"].join("\n"),
    );
    expect(result.unmatched).toEqual([]);
    expect(result.cards).toHaveLength(2);
    expect(result.cards[0]).toMatchObject({ name: "Oranguru", set: "SUM", collectorNumber: "113" });
  });

  it("flags lines without a quantity or set code", () => {
    const result = parsePokemon(["Chien-Pao ex PAL 61", "Random Trainer Card"].join("\n"));
    expect(result.cards).toEqual([]);
    expect(result.unmatched).toHaveLength(2);
  });
});

describe("sniffAndParse — format detection", () => {
  it("detects PTCGL by section headers", () => {
    const r = sniffAndParse("Pokémon: 1\n1 Pikachu SVI 138");
    expect(r.format).toBe("pokemon");
  });

  it("detects legacy PTCGO by banner", () => {
    const r = sniffAndParse("##Pokémon - 1\n* 1 Oranguru SUM 113");
    expect(r.format).toBe("pokemon");
  });

  it("detects MTG by section headers", () => {
    const r = sniffAndParse("Deck\n4 Lightning Bolt");
    expect(r.format).toBe("mtg");
  });

  it("falls back to the bare-set-line ratio when there are no headers", () => {
    const r = sniffAndParse("3 Chien-Pao ex PAL 61\n4 Ultra Ball SVI 196");
    expect(r.format).toBe("pokemon");
  });

  it("defaults to MTG for ambiguous input", () => {
    const r = sniffAndParse("4 Lightning Bolt");
    expect(r.format).toBe("mtg");
    expect(r.cards[0].name).toBe("Lightning Bolt");
  });
});
