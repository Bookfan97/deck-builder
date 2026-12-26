// Opening-hand odds — hypergeometric P(at least one copy) for the free
// analysis path (never gated; guarded by tests/analysis-ungated.test.ts).
//
// MTG only at the render boundary: Pokémon sets aside six prize cards
// before the opener, which this deliberately does not model (walkthrough
// NDA-372: prize-card variant later).

export interface HandOddsTier {
  /** Copy count shared by every name in the tier */
  count: number;
  /** Card names at that count, alphabetical */
  names: string[];
  /** P(≥1 copy) in an opening hand of 7, 0..1 */
  inOpening: number;
  /** P(≥1 copy) among the first 10 cards seen (7 + 3 draws), 0..1 */
  inTen: number;
}

/** P(≥1 copy) drawing `seen` cards without replacement from `deckSize`. */
function pAtLeastOne(copies: number, seen: number, deckSize: number): number {
  if (copies <= 0 || seen <= 0) return 0;
  // Drawing past the copies guarantees at least one.
  if (seen > deckSize - copies) return 1;
  let pNone = 1;
  for (let i = 0; i < seen; i++) {
    pNone *= (deckSize - copies - i) / (deckSize - i);
  }
  return 1 - pNone;
}

/**
 * Odds per copy-count tier (4 copies, 3, 2, 1), most copies first: one row
 * per tier keeps the panel compact, and every card in a tier shares the
 * same numbers because the math only depends on the count.
 */
export function openingHandOdds(
  cards: { name: string; count: number }[],
): HandOddsTier[] {
  const deckSize = cards.reduce((sum, c) => sum + c.count, 0);
  if (deckSize <= 0) return [];
  const byCount = new Map<number, string[]>();
  for (const card of cards) {
    if (card.count <= 0) continue;
    const names = byCount.get(card.count) ?? [];
    names.push(card.name);
    byCount.set(card.count, names);
  }
  return [...byCount.entries()]
    .sort(([a], [b]) => b - a)
    .map(([count, names]) => ({
      count,
      names: [...names].sort(),
      inOpening: pAtLeastOne(count, 7, deckSize),
      inTen: pAtLeastOne(count, 10, deckSize),
    }));
}
