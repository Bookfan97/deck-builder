import type { ParseResult, ParsedCard, Section, UnmatchedLine } from "./types";

// PTCGL clipboard export is the canonical spec; Limitless drops the
// "Total Cards" trailer and uses plain energy names; legacy PTCGO uses
// "##Pokémon - 13" banners with "* 1 Name SET 123" lines.

const SECTION_BY_NAME: Record<string, Section> = {
  "pokémon": "main",
  "pokemon": "main",
  "trainer": "main",
  "energy": "main",
};

const LEGACY_BANNER = /^##\s*(Pokémon|Pokemon|Trainer|Energy)\s*-\s*\d+/i;
const SECTION_HEADER = /^(Pokémon|Pokemon|Trainer|Energy)\s*:\s*\d+\s*$/i;
const TOTAL_LINE = /^Total Cards\s*:\s*(\d+)\s*$/i;
const QTY_PREFIX = /^\*?\s*(\d+)\s+/;
const SET_LINE = /^(.+?)\s+([A-Z0-9]{2,6})\s+(\d+[A-Za-z]?)\s*(PH)?$/;

export function parsePokemon(text: string): ParseResult {
  const cards: ParsedCard[] = [];
  const unmatched: UnmatchedLine[] = [];
  let section: Section = "main";
  let declaredTotal: number | undefined;
  // Which subsection we're in only matters for name-only energy lines.
  let subsection = "";

  text.split(/\r?\n/).forEach((raw, i) => {
    const lineNo = i + 1;
    const line = raw.trim();
    if (!line) return;

    const total = line.match(TOTAL_LINE);
    if (total) {
      declaredTotal = Number(total[1]);
      return;
    }

    const legacy = line.match(LEGACY_BANNER);
    if (legacy) {
      subsection = legacy[1].toLowerCase();
      section = "main";
      return;
    }

    const header = line.match(SECTION_HEADER);
    if (header) {
      subsection = header[1].toLowerCase();
      section = SECTION_BY_NAME[header[1].toLowerCase()] ?? "main";
      return;
    }

    const qty = line.match(QTY_PREFIX);
    if (!qty) {
      unmatched.push({ line: lineNo, text: line, reason: "No quantity found (expected \"N Name SET NUMBER\")" });
      return;
    }
    const count = Number(qty[1]);
    let rest = line.slice(qty[0].length).trim();

    let foil = false;
    if (/\s+PH$/.test(rest)) {
      foil = true;
      rest = rest.replace(/\s+PH$/, "").trim();
    }

    const withSet = rest.match(SET_LINE);
    if (withSet) {
      cards.push({
        name: withSet[1].trim(),
        count,
        set: withSet[2].toUpperCase(),
        collectorNumber: withSet[3],
        foil,
        section,
      });
      return;
    }

    // Name-only lines are valid for basic energy (Limitless style).
    if (subsection === "energy" || /\benergy$/i.test(rest)) {
      cards.push({ name: rest, count, foil, section });
      return;
    }

    unmatched.push({
      line: lineNo,
      text: line,
      reason: "Expected \"Name SET NUMBER\" (or a plain energy name)",
    });
  });

  return { format: "pokemon", cards, unmatched, declaredTotal };
}
