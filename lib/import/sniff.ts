import type { ParseResult } from "./types";
import { parseMtg } from "./mtg";
import { parsePokemon } from "./pokemon";

const POKEMON_SIGNAL =
  /^##\s*(Pokémon|Pokemon)\b|^(Pokémon|Pokemon|Trainer|Energy)\s*:\s*\d+|^Total Cards\s*:/im;
const MTG_SIGNAL =
  /^(Deck|Mainboard|Main Deck|Sideboard|Commander|Companion|Maybeboard)\s*:?$/im;
// Bare "qty name SETCODE number" (PTCGL) vs MTG's parenthesized "(SET) 123"
const BARE_SET_LINE = /^\*?\s*\d+\s+.+\s+[A-Z0-9]{2,6}\s+\d+[A-Za-z]?\s*(PH)?$/;

/**
 * Detect the format from structural signals, then parse with the matching
 * parser. Ties and ambiguous input fall through to MTG, whose unmatched-line
 * review is the safety net either way.
 */
export function sniffAndParse(text: string): ParseResult {
  if (POKEMON_SIGNAL.test(text)) return parsePokemon(text);
  if (MTG_SIGNAL.test(text)) return parseMtg(text);

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#") && !l.startsWith("//"));
  if (lines.length === 0) return parseMtg(text);

  const qtyLines = lines.filter((l) => /^(\d+|[xX]\d+|\d+[xX]|\(\d+\)|\[\d+\])\s+/.test(l));
  const bareSet = lines.filter((l) => BARE_SET_LINE.test(l)).length;
  if (qtyLines.length > 0 && bareSet / qtyLines.length > 0.5) {
    return parsePokemon(text);
  }
  return parseMtg(text);
}
