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
  const c = card as {
    id: string;
    name: string;
    supertype: string;
    subtypes: string[];
    images: { small: string };
    set?: { ptcgoCode?: string };
    regulationMark?: string;
  };
  return {
    id: c.id,
    name: c.name,
    subtitle: [c.supertype, ...c.subtypes].join(" — "),
    image: c.images.small,
    basicEnergy: c.supertype === "Energy" && c.subtypes.includes("Basic"),
    set: c.set?.ptcgoCode,
    regulationMark:
      typeof c.regulationMark === "string" ? c.regulationMark : undefined,
  };
}
