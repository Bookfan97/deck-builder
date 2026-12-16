import type { ParseResult, ParsedCard, Section, UnmatchedLine } from "./types";

// Section headers drive sections (blank lines only matter as an MTGO-style
// fallback in headerless lists — see sniff: this parser is format-only).
const SECTION_HEADERS: Record<string, Section> = {
  deck: "main",
  main: "main",
  mainboard: "main",
  "main deck": "main",
  sideboard: "sideboard",
  "side board": "sideboard",
  "side deck": "sideboard",
  side: "sideboard",
  sb: "sideboard",
  commander: "commander",
  companion: "companion",
  maybeboard: "maybeboard",
  maybe: "maybeboard",
};

// Type-group labels ("Creatures", "Basic Lands"…) are formatting, not sections.
const TYPE_HEADERS = new Set([
  "creatures",
  "creature",
  "instants",
  "instant",
  "sorceries",
  "sorcery",
  "artifacts",
  "artifact",
  "enchantments",
  "enchantment",
  "lands",
  "land",
  "basic lands",
  "nonbasic lands",
  "planeswalkers",
  "planeswalker",
  "battles",
  "battle",
  "other",
  "nonland",
]);

const QTYS: Array<[RegExp, (m: RegExpMatchArray) => number]> = [
  [/^(\d+)\s+/, (m) => Number(m[1])], // 4 Name
  [/^(\d+)[xX]\s+/, (m) => Number(m[1])], // 4x Name
  [/^[xX](\d+)\s+/, (m) => Number(m[1])], // x4 Name
  [/^\((\d+)\)\s+/, (m) => Number(m[1])], // (4) Name
  [/^\[(\d+)\]\s+/, (m) => Number(m[1])], // [4] Name
  [/^(\d+)\*\s+/, (m) => Number(m[1])], // 4* Name
];

// Trailing "(SET)" or "[SET]", optionally followed by a collector number
// ("(M11) 146", "(SET) ABC-123", "[MH3]"). Set codes must contain a letter
// so "(2)"-style leftovers stay part of the name.
const SET_AT_END =
  /\s*[([]([A-Za-z0-9]{2,5})[)\]](?:\s+([A-Za-z0-9]+(?:-[A-Za-z0-9]+)?))?$/;

export function parseMtg(text: string): ParseResult {
  const cards: ParsedCard[] = [];
  const unmatched: UnmatchedLine[] = [];
  let section: Section = "main";
  let sawSectionHeader = false;

  const lines = text.split(/\r?\n/);
  lines.forEach((raw, i) => {
    const lineNo = i + 1;
    const line = raw.trim();
    if (!line) {
      // MTGO-style exports separate the sideboard with a blank line;
      // only trust that when no explicit section header exists.
      if (!sawSectionHeader && cards.length > 0) section = "sideboard";
      return;
    }
    if (line.startsWith("#") || line.startsWith("//")) return;

    const header = line.replace(/:$/, "").toLowerCase();
    if (header in SECTION_HEADERS) {
      section = SECTION_HEADERS[header];
      sawSectionHeader = true;
      return;
    }
    if (TYPE_HEADERS.has(header)) return;

    // Tab-separated spreadsheet rows: qty \t name \t set…
    if (raw.includes("\t")) {
      const cells = raw.split("\t").map((c) => c.trim());
      const qty = Number(cells[0]);
      if (Number.isInteger(qty) && qty > 0 && cells[1]) {
        cards.push({ name: cells[1], count: qty, set: cells[2] || undefined, section });
        return;
      }
      unmatched.push({ line: lineNo, text: line, reason: "Tab-separated row without a quantity" });
      return;
    }

    let rest = line;
    let count = 1;
    let matchedQty = false;
    for (const [re, toCount] of QTYS) {
      const m = rest.match(re);
      if (m) {
        count = toCount(m);
        rest = rest.slice(m[0].length).trim();
        matchedQty = true;
        break;
      }
    }
    // Bare name = one copy, but "Lightning Bolt 4" / "Name x4" are NOT valid
    // quantity forms anywhere — flag them so the review step can surface them.
    if (!matchedQty) {
      if (/\s+[xX]?\d+$/.test(line)) {
        unmatched.push({ line: lineNo, text: line, reason: "Quantity must come before the card name (e.g. \"4 Name\")" });
        return;
      }
      if (/^4:\s*/i.test(line)) {
        unmatched.push({ line: lineNo, text: line, reason: "Unrecognized quantity format \"4:\"" });
        return;
      }
    }

    if (!rest) {
      unmatched.push({ line: lineNo, text: line, reason: "No card name found" });
      return;
    }

    let foil = false;
    if (/\s*\*F\*\s*$/.test(rest)) {
      foil = true;
      rest = rest.replace(/\s*\*F\*\s*$/, "").trim();
    }
    if (/\s*\(F\)(?=\s|$)/.test(rest)) {
      foil = true;
      rest = rest.replace(/\s*\(F\)/, "").trim();
    }

    let set: string | undefined;
    let collectorNumber: string | undefined;
    const setMatch = rest.match(SET_AT_END);
    if (setMatch && /[A-Za-z]/.test(setMatch[1])) {
      set = setMatch[1].toUpperCase();
      collectorNumber = setMatch[2];
      rest = rest.slice(0, setMatch.index).trim();
    }

    if (!rest) {
      unmatched.push({ line: lineNo, text: line, reason: "No card name found" });
      return;
    }

    cards.push({ name: rest, count, set, collectorNumber, foil, section });
  });

  return { format: "mtg", cards, unmatched };
}
