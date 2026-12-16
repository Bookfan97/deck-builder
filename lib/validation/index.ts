// Deck validation engines — pure functions, the correctness core of the app.
// Standard-format rules for MTG and Pokémon.

export interface DeckCardInput {
  id: string;
  name: string;
  count: number;
  /** MTG: card with the basic supertype (captured from Scryfall type_line) */
  basicLand?: boolean;
  /** MTG: Scryfall legalities.standard === "legal" */
  standardLegal?: boolean;
  /** Pokémon: basic Energy card (no copy limit) */
  basicEnergy?: boolean;
}

export interface ValidationIssue {
  /** Stable rule id, e.g. "deck-size", "copies", "format-legality" */
  rule: string;
  message: string;
}

export type Game = "mtg" | "pokemon";

export function validateDeck(game: Game, cards: DeckCardInput[]): ValidationIssue[] {
  return game === "mtg" ? validateMtg(cards) : validatePokemon(cards);
}

function validateMtg(cards: DeckCardInput[]): ValidationIssue[] {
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
      });
    }
  }

  // Format legality, from Scryfall legalities.standard captured at add time.
  for (const card of cards) {
    if (card.standardLegal === false) {
      issues.push({
        rule: "format-legality",
        message: `Not Standard-legal: ${card.name}.`,
      });
    }
  }

  return issues;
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
      });
    }
  }

  // No reliable Standard-legality data from the Pokémon TCG API (regulation
  // marks aren't exposed) — format legality is not checked for Pokémon yet.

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
