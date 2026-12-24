// Collection CSV import — dialect-tolerant parser. The research (Deck import
// export and site integrations, "Collection import/export") found CSV is the
// de-facto collection interchange and the dialects differ only in header
// names plus extra columns: Moxfield (Count/Name/Edition/Collector Number),
// Archidekt (Quantity/Edition Code/Collector Number), MTGGoldfish
// (Quantity/Card/Expansion), Deckbox (Count/Name + tradelist columns).
// So: the header row picks the mapping, unknown columns are ignored, and
// order/case never matter. Only a Name column is required (Moxfield's rule).
import type { UnmatchedLine } from "@/lib/import/types";

export interface CollectionRow {
  name: string;
  /** Lowercased set code; '' when the CSV has no edition column/value. */
  setCode: string;
  /** '' when the CSV has no collector number. */
  collectorNumber: string;
  quantity: number;
}
export interface CollectionParseResult {
  rows: CollectionRow[];
  /** Data lines that could not be imported — always surfaced, never dropped. */
  unmatched: UnmatchedLine[];
  /** Set when nothing can be imported (missing/empty header, no Name column). */
  error?: string;
}

/** Same ceiling as deck card counts (lib/decks MAX_COUNT). */
const MAX_QTY = 999;

// Header aliases per research: dialect name → our column.
const HEADER_MAP: Record<string, keyof Pick<CollectionRow, "name" | "setCode" | "collectorNumber" | "quantity">> = {
  count: "quantity",
  quantity: "quantity",
  name: "name",
  card: "name",
  edition: "setCode",
  "edition code": "setCode",
  expansion: "setCode",
  set: "setCode",
  "set code": "setCode",
  "collector number": "collectorNumber",
  "card number": "collectorNumber",
  number: "collectorNumber",
};

/**
 * RFC-4180-ish record splitter: quoted fields may contain commas, quotes
 * (doubled) and newlines. Returns each cell with the 1-based line the record
 * started on, so unmatched rows can point back at the original text.
 */
function splitRecords(text: string): { cells: string[]; line: number }[] {
  const records: { cells: string[]; line: number }[] = [];
  let cells: string[] = [];
  let field = "";
  let inQuotes = false;
  let line = 1;
  let recordLine = 1;
  let sawContent = false;
  const pushField = () => {
    cells.push(field);
    field = "";
  };
  const pushRecord = () => {
    pushField();
    // Skip records that are entirely empty (blank lines).
    if (!(cells.length === 1 && cells[0].trim() === "")) {
      records.push({ cells, line: recordLine });
    }
    cells = [];
    sawContent = false;
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (!sawContent) {
      recordLine = line;
      sawContent = true;
    }
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        if (ch === "\n") line++;
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      pushField();
    } else if (ch === "\n") {
      line++;
      pushRecord();
    } else if (ch === "\r") {
      // handled with the following \n; lone \r ends the record
      if (text[i + 1] !== "\n") pushRecord();
    } else {
      field += ch;
    }
  }
  if (sawContent || field.length > 0 || cells.length > 0) pushRecord();
  return records;
}

function toQuantity(raw: string): number | null {
  const v = raw.trim();
  if (v === "") return 1; // Moxfield: only Name is required
  if (!/^\d+$/.test(v)) return null;
  const n = Number(v);
  if (n < 1 || n > MAX_QTY) return null;
  return n;
}

/**
 * Parse a collection CSV into rows ready for upsert, plus every line that
 * could not be imported. Duplicate (name, set, collector) rows within one
 * file merge by summing — capped at MAX_QTY — so one paste is one state.
 */
export function parseCollectionCsv(text: string): CollectionParseResult {
  const records = splitRecords(text);
  if (records.length === 0) {
    return { rows: [], unmatched: [], error: "Paste a CSV with a header row and card lines." };
  }
  const header = records[0];
  const cols: Partial<Record<"name" | "setCode" | "collectorNumber" | "quantity", number>> = {};
  header.cells.forEach((cell, i) => {
    const key = HEADER_MAP[cell.trim().toLowerCase()];
    if (key && cols[key] === undefined) cols[key] = i;
  });
  if (cols.name === undefined) {
    return { rows: [], unmatched: [], error: 'No "Name" column found — is this a card list CSV?' };
  }
  const rows: CollectionRow[] = [];
  const index = new Map<string, CollectionRow>();
  const unmatched: UnmatchedLine[] = [];
  for (const record of records.slice(1)) {
    const cell = (col: number | undefined) =>
      col === undefined ? "" : (record.cells[col] ?? "").trim();
    const name = cell(cols.name);
    if (!name) {
      unmatched.push({ line: record.line, text: record.cells.join(","), reason: "Missing card name." });
      continue;
    }
    const quantity = toQuantity(cell(cols.quantity));
    if (quantity === null) {
      unmatched.push({
        line: record.line,
        text: record.cells.join(","),
        reason: `Quantity must be a whole number 1–${MAX_QTY}.`,
      });
      continue;
    }
    // Set codes compare case-insensitively everywhere (Scryfall stores
    // lowercase, MTG exports are uppercase), so normalise at the door.
    const setCode = cell(cols.setCode).toLowerCase();
    const collectorNumber = cell(cols.collectorNumber);
    const key = `${name}\u0000${setCode}\u0000${collectorNumber}`;
    const existing = index.get(key);
    if (existing) {
      existing.quantity = Math.min(MAX_QTY, existing.quantity + quantity);
    } else {
      const row: CollectionRow = { name, setCode, collectorNumber, quantity };
      index.set(key, row);
      rows.push(row);
    }
  }
  if (rows.length === 0 && unmatched.length === 0) {
    return { rows, unmatched, error: "No card rows found under the header." };
  }
  return { rows, unmatched };
}
