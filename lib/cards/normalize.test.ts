import { describe, it, expect } from "vitest";
import { toResult } from "./normalize";

// ADR 0003: the Pokémon branch reads TCGdex card objects and must reproduce
// the subtitle/set/collectorNumber shape the deck rows, PTCGL export
// (section heads must be exactly "Pokémon"), and validation depend on.

describe("toResult (pokemon, TCGdex shape)", () => {
  it("reconstructs a Stage 2 ex Pokémon subtitle and printing fields", () => {
    const r = toResult(
      {
        id: "sv06-130",
        name: "Dragapult ex",
        category: "Pokemon",
        stage: "Stage2",
        suffix: "ex",
        image: "https://assets.tcgdex.net/en/sv/sv06/130",
        localId: "130",
        regulationMark: "H",
        set: { id: "sv06", abbreviation: { official: "TWM" } },
      },
      "pokemon",
    );
    expect(r.subtitle).toBe("Pokémon — Stage 2 — ex");
    expect(r.image).toBe("https://assets.tcgdex.net/en/sv/sv06/130/low.webp");
    expect(r.set).toBe("TWM");
    expect(r.collectorNumber).toBe("130");
    expect(r.regulationMark).toBe("H");
    expect(r.basicEnergy).toBe(false);
  });

  it("renders a Basic ex as Pokémon — Basic — ex", () => {
    const r = toResult(
      { id: "sv05-123", name: "Raging Bolt ex", category: "Pokemon", stage: "Basic", suffix: "ex" },
      "pokemon",
    );
    expect(r.subtitle).toBe("Pokémon — Basic — ex");
  });

  it("maps Trainer trainerType and ACE SPEC rarity", () => {
    expect(
      toResult(
        { id: "me01-114", name: "Boss's Orders", category: "Trainer", trainerType: "Supporter", regulationMark: "I" },
        "pokemon",
      ).subtitle,
    ).toBe("Trainer — Supporter");
    expect(
      toResult(
        { id: "sv05-157", name: "Prime Catcher", category: "Trainer", trainerType: "Item", rarity: "ACE SPEC Rare" },
        "pokemon",
      ).subtitle,
    ).toBe("Trainer — Item — ACE SPEC");
  });

  it("flags basic energies (energyType Normal) and exempts specials", () => {
    const basic = toResult(
      { id: "sve-013", name: "Psychic Energy", category: "Energy", energyType: "Normal", localId: "013" },
      "pokemon",
    );
    expect(basic.subtitle).toBe("Energy — Basic");
    expect(basic.basicEnergy).toBe(true);
    expect(basic.collectorNumber).toBe("13"); // leading zeros stripped

    const special = toResult(
      { id: "sv05-161", name: "Mist Energy", category: "Energy", energyType: "Special" },
      "pokemon",
    );
    expect(special.subtitle).toBe("Energy — Special");
    expect(special.basicEnergy).toBe(false);
  });

  it("keeps the MTG branch unchanged", () => {
    const r = toResult(
      {
        id: "abc",
        name: "Sol Ring",
        type_line: "Artifact",
        image_uris: { small: "https://cards.scryfall.io/x.jpg" },
        cmc: 0,
        oracle_text: "{T}: Add {C}.",
        legalities: { standard: "legal" },
        set: "lea",
        collector_number: "163",
      },
      "mtg",
    );
    expect(r.subtitle).toBe("Artifact");
    expect(r.set).toBe("lea");
    expect(r.collectorNumber).toBe("163");
    expect(r.basicEnergy).toBeFalsy();
  });
});
