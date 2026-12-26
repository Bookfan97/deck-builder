// Deck validation engines — pure functions, the correctness core of the app.
// Also home to the card-level format badge readers (NDA-394): same rules,
// read at one card instead of a deck.
// Standard-format rules for MTG and Pokémon.

export interface DeckCardInput {
  id: string;
  name: string;
  count: number;
  /** MTG: card with the basic supertype (captured from Scryfall type_line) */
  basicLand?: boolean;
  /** MTG: Scryfall legalities.standard === "legal" (stored decks predate `legalities`) */
  standardLegal?: boolean;
  /** MTG: full Scryfall legalities map — the per-format source of truth */
  legalities?: Record<string, string>;
  /** Pokémon: basic Energy card (no copy limit) */
  basicEnergy?: boolean;
  /** Pokémon: regulation mark letter (H/I/J = current Standard window) */
  regulationMark?: string;
  /** MTG: printing's set code (per-printing legality detail, NDA-395) */
  set?: string;
}

export interface ValidationIssue {
  /** Stable rule id, e.g. "deck-size", "copies", "format-legality" */
  rule: string;
  message: string;
  /** Offending card when the rule is about one card (NDA-395).
   *  Grouped rules (copies) carry only the name — no single id exists. */
  cardId?: string;
  cardName?: string;
  /** Structured reason alongside the human message: MTG
   *  `set <code> → <status> in <format>`, Pokémon
   *  `regulation mark <X> outside window <H, I, J>`. */
  detail?: string;
}

export type Game = "mtg" | "pokemon";
export type MtgFormat = "standard" | "pioneer" | "modern";

export const MTG_FORMATS: MtgFormat[] = ["standard", "pioneer", "modern"];

export function isMtgFormat(value: string): value is MtgFormat {
  return (MTG_FORMATS as string[]).includes(value);
}

export function validateDeck(
  game: Game,
  cards: DeckCardInput[],
  format: string = "standard",
): ValidationIssue[] {
  return game === "mtg" ? validateMtg(cards, format) : validatePokemon(cards);
}

function validateMtg(
  cards: DeckCardInput[],
  format: string,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const total = cards.reduce((sum, c) => sum + c.count, 0);

  // Standard: a deck contains at least 60 cards (no maximum).
  if (total < 60) {
    issues.push({
      rule: "deck-size",
      message: `Deck needs ${60 - total} more card${60 - total === 1 ? "" : "s"} (minimum 60).`,
    });
  }

  // 4-copy limit, grouped by card name across printings; basic lands exempt.
  for (const [name, count] of groupByName(cards, (c) => !c.basicLand)) {
    if (count > 4) {
      issues.push({
        rule: "copies",
        message: `4-copy limit exceeded: ${name} has ${count} copies (maximum 4).`,
        cardName: name,
      });
    }
  }

  // Format legality — one card at a time through the shared checker.
  for (const card of cards) {
    const issue = cardFormatIssue("mtg", card, format);
    if (issue) issues.push(issue);
  }

  return issues;
}

// Pokémon Standard window: cards are legal by their regulation mark (the
// letter printed bottom-left). As of the 2026 rotation that is H, I, J.
// Update this list when Pokémon rotates (yearly); research: TopDeck Society
// and Turny standard-rotation pages,2026-11.
const STANDARD_REGULATION_MARKS = new Set(["H", "I", "J"]);

/** Everything a per-card format rule reads (count is irrelevant to legality). */
export type FormatCheckInput = Omit<DeckCardInput, "count">;

/**
 * The single per-card format check (NDA-395): deck validation, the builder's
 * add-time surfacing, and anything else asking "may this card be here?" all
 * read THIS — no second rules implementation. Returns null when the card is
 * legal or when we have no data (both validators stay permissive without
 * captured legalities/marks, matching the legacy-save back-compat rule).
 */
export function cardFormatIssue(
  game: Game,
  card: FormatCheckInput,
  format: string,
): ValidationIssue | null {
  if (game === "mtg") {
    const formatLabel = format.charAt(0).toUpperCase() + format.slice(1);
    // Older stored decks only carry `standardLegal`; per-format checks for
    // those cards are permissive until the deck is re-edited (re-captured).
    const status =
      card.legalities?.[format] ??
      (format === "standard" && card.standardLegal !== undefined
        ? card.standardLegal
          ? "legal"
          : "not_legal"
        : undefined);
    if (status === undefined || status === "legal") return null;
    return {
      rule: "format-legality",
      message: `Not ${formatLabel}-legal: ${card.name}${card.set ? ` (set ${card.set})` : ""}.`,
      cardId: card.id,
      cardName: card.name,
      detail: `set ${card.set ?? "unknown"} → ${status} in ${format}`,
    };
  }

  // Pokémon Standard window by regulation mark (NDA-311 lineage). Basic
  // Energy and uncaptured marks stay legal.
  if (card.basicEnergy) return null;
  const mark = card.regulationMark;
  if (!mark) return null;
  const up = mark.toUpperCase();
  if (STANDARD_REGULATION_MARKS.has(up)) return null;
  return {
    rule: "format-legality",
    message: `Not Standard-legal: ${card.name} (regulation mark ${up} has rotated out).`,
    cardId: card.id,
    cardName: card.name,
    detail: `regulation mark ${up} outside window ${[...STANDARD_REGULATION_MARKS].join(", ")}`,
  };
}

/** One card-level format badge for the detail page (NDA-394). */
export interface FormatBadge {
  format: string;
  legal: boolean;
  reason?: string;
}

/**
 * Card-level MTG badges from a Scryfall per-printing legalities map —
 * the same data deck validation consumes, read at the card, not the deck.
 * Formats: MTG_FORMATS (standard/pioneer/modern). Anything that is not
 * exactly "legal" renders illegal with a visible reason.
 */
export function mtgFormatBadges(
  legalities?: Record<string, string>,
): FormatBadge[] {
  if (!legalities) return [];
  return MTG_FORMATS.flatMap((f): FormatBadge[] => {
    const status = legalities[f];
    if (!status) return [];
    if (status === "legal") return [{ format: f, legal: true }];
    return [
      {
        format: f,
        legal: false,
        reason: `This printing is ${status.replace(/_/g, " ")}.`,
      },
    ];
  });
}

/**
 * Card-level Pokémon Standard badge from the regulation mark — the same
 * window validatePokemon uses. No captured mark (older printings, sources
 * that omit the field) returns null: the validator is permissive there, so
 * the badge must not claim either way.
 */
export function pokemonStandardBadge(
  regulationMark?: string | null,
): FormatBadge | null {
  if (!regulationMark) return null;
  const mark = regulationMark.toUpperCase();
  if (STANDARD_REGULATION_MARKS.has(mark)) {
    return { format: "standard", legal: true };
  }
  return {
    format: "standard",
    legal: false,
    reason: `Regulation mark ${mark} has rotated out of Standard.`,
  };
}

function validatePokemon(cards: DeckCardInput[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const total = cards.reduce((sum, c) => sum + c.count, 0);

  // Pokémon: a deck contains exactly 60 cards.
  if (total < 60) {
    issues.push({
      rule: "deck-size",
      message: `Deck needs ${60 - total} more card${60 - total === 1 ? "" : "s"} (exactly 60).`,
    });
  } else if (total > 60) {
    issues.push({
      rule: "deck-size",
      message: `Deck has ${total - 60} card${total - 60 === 1 ? "" : "s"} over the 60-card limit.`,
    });
  }

  // 4-copy limit, grouped by card name across printings; basic Energy exempt.
  for (const [name, count] of groupByName(cards, (c) => !c.basicEnergy)) {
    if (count > 4) {
      issues.push({
        rule: "copies",
        message: `4-copy limit exceeded: ${name} has ${count} copies (maximum 4).`,
        cardName: name,
      });
    }
  }

  // Format legality by regulation mark (AC: NDA-311) through the same
  // per-card checker the builder's add path uses (NDA-395).
  for (const card of cards) {
    const issue = cardFormatIssue("pokemon", card, "standard");
    if (issue) issues.push(issue);
  }

  return issues;
}

function groupByName(
  cards: DeckCardInput[],
  eligible: (card: DeckCardInput) => boolean,
): Map<string, number> {
  const grouped = new Map<string, number>();
  for (const card of cards) {
    if (!eligible(card)) continue;
    grouped.set(card.name, (grouped.get(card.name) ?? 0) + card.count);
  }
  return grouped;
}
