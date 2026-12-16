// Deck list parsers — the format-sniffing import layer.
// Leniency contract derived from XMage's TxtDeckImporter and Cockatrice's
// plain-text parser (see reports/Deck import export and site integrations.md).

export type Section = "main" | "sideboard" | "commander" | "companion" | "maybeboard";
export type DeckFormat = "mtg" | "pokemon";

export interface ParsedCard {
  name: string;
  count: number;
  set?: string;
  collectorNumber?: string;
  foil?: boolean;
  section: Section;
}

export interface UnmatchedLine {
  /** 1-based line number in the original text */
  line: number;
  text: string;
  reason: string;
}

export interface ParseResult {
  format: DeckFormat;
  cards: ParsedCard[];
  unmatched: UnmatchedLine[];
  /** PTCGL "Total Cards: N" trailer, when present */
  declaredTotal?: number;
}

export { parseMtg } from "./mtg";
export { parsePokemon } from "./pokemon";
export { sniffAndParse } from "./sniff";
