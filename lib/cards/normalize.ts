import { tcgdexImage } from "@/lib/tcgdex-image";

// Normalized card shape shared by the search results, deck entries, and
// the import flow — converted from raw API card objects.

export type Game = "mtg" | "pokemon";

export interface NormalizedCard {
  id: string;
  name: string;
  subtitle: string;
  image?: string;
  /** MTG: type_line has the Basic + Land supers (lands exempt from 4-copy rule) */
  basicLand?: boolean;
  /** MTG: Scryfall legalities.standard === "legal" */
  standardLegal?: boolean;
  /** MTG: full Scryfall legalities map (standard/pioneer/modern/…) */
  legalities?: Record<string, string>;
  /** MTG: Scryfall cmc, drives the mana curve */
  cmc?: number;
  /** Pokémon: basic Energy (exempt from 4-copy rule) */
  basicEnergy?: boolean;
  /** MTG: oracle text, scanned for synergy keywords */
  oracleText?: string;
  /** Printing: set code (Scryfall `set`, Pokémon PTCGL `ptcgoCode`) */
  set?: string;
  /** MTG collector number */
  collectorNumber?: string;
  /** Foil/foil-marker copy (from import; not inferable from API objects) */
  foil?: boolean;
  /** Pokémon: regulation mark letter (H/I/J = current Standard window) */
  regulationMark?: string;
}

export function toResult(card: Record<string, unknown>, game: Game): NormalizedCard {
  if (game === "mtg") {
    const c = card as {
      id: string;
      name: string;
      type_line: string;
      cmc?: number;
      oracle_text?: string;
      set?: string;
      collector_number?: string;
      image_uris?: { small?: string };
      legalities?: Record<string, string>;
    };
    const typeLine = c.type_line ?? "";
    return {
      id: c.id,
      name: c.name,
      subtitle: typeLine,
      image: c.image_uris?.small,
      basicLand: typeLine.includes("Basic") && typeLine.includes("Land"),
      standardLegal: c.legalities
        ? c.legalities.standard === "legal"
        : undefined,
      legalities: c.legalities,
      cmc: typeof c.cmc === "number" ? c.cmc : 0,
      oracleText: typeof c.oracle_text === "string" ? c.oracle_text : "",
      set: c.set,
      collectorNumber: c.collector_number,
    };
  }
  // TCGdex card (ADR 0003): category/stage/suffix/trainerType/energyType
  // reconstruct the subtitle shape the app and PTCGL export depend on.
  const c = card as {
    id: string;
    name: string;
    category?: string;
    stage?: string | null;
    suffix?: string | null;
    trainerType?: string | null;
    energyType?: string | null;
    rarity?: string | null;
    regulationMark?: string | null;
    image?: string;
    localId?: string;
    set?: { abbreviation?: { official?: string } };
  };
  // "Pokemon" carries no accent on TCGdex, but export's section head must be
  // exactly "Pokémon" (PTCGL_ORDER). MEGA is not encoded on TCGdex cards —
  // MEG suffixes render as plain "ex" (cosmetic only; no rule reads it).
  const head = c.category === "Pokemon" ? "Pokémon" : c.category ?? "Trainer";
  const parts = [head];
  if (c.category === "Pokemon") {
    if (c.stage) parts.push(c.stage.replace(/^Stage(\d)$/, "Stage $1"));
    if (c.suffix) parts.push(c.suffix);
  } else if (c.category === "Trainer") {
    if (c.trainerType) parts.push(c.trainerType);
    if (c.rarity?.startsWith("ACE SPEC")) parts.push("ACE SPEC");
  } else if (c.energyType) {
    // TCGdex marks basic energies "Normal", specials carry their own name.
    parts.push(c.energyType === "Normal" ? "Basic" : c.energyType);
  }
  return {
    id: c.id,
    name: c.name,
    subtitle: parts.join(" — "),
    image: c.image ? tcgdexImage(c.image) : undefined,
    // Only "Special" is special: a missing energyType must not disqualify a
    // legal 12-basic-energy deck from the 4-copy exemption.
    basicEnergy: c.category === "Energy" && c.energyType !== "Special",
    set: c.set?.abbreviation?.official,
    collectorNumber: c.localId?.replace(/^0+(?=\d)/, ""),
    regulationMark:
      typeof c.regulationMark === "string" ? c.regulationMark : undefined,
  };
}
