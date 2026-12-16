// Deck analysis — pure functions producing display data for the deck pane.

export interface AnalysisBar {
  label: string;
  count: number;
}

export interface DeckAnalysis {
  /** Mana-cost curve; null for games without one (Pokémon) */
  curve: AnalysisBar[] | null;
  /** Card type / supertype balance */
  balance: AnalysisBar[];
}

export interface AnalysisCardInput {
  name: string;
  count: number;
  /** MTG: Scryfall type_line (or the tile subtitle) */
  typeLine?: string;
  /** MTG: Scryfall cmc */
  cmc?: number;
  /** Pokémon: supertype segment of the tile subtitle ("Pokémon — Basic") */
  supertype?: string;
}

// Priority order: a card lands in the first matching bucket
// (an "Artifact Creature" counts as a Creature, a dual land as a Land).
const MTG_TYPES = [
  "Land",
  "Creature",
  "Instant",
  "Sorcery",
  "Enchantment",
  "Artifact",
  "Planeswalker",
  "Battle",
] as const;

export function analyzeDeck(
  game: "mtg" | "pokemon",
  cards: AnalysisCardInput[],
): DeckAnalysis {
  return game === "mtg" ? analyzeMtg(cards) : analyzePokemon(cards);
}

function analyzeMtg(cards: AnalysisCardInput[]): DeckAnalysis {
  // Buckets 0–6 plus7+; lands (cmc 0) sit in the0 bucket alongside 0-drops.
  const bucketCounts = new Array<number>(8).fill(0);
  const balance = new Map<string, number>();

  for (const card of cards) {
    const bucket = Math.min(Math.floor(card.cmc ?? 0), 7);
    bucketCounts[bucket] += card.count;

    const typeLine = (card.typeLine ?? "").split("//")[0];
    const label =
      MTG_TYPES.find((t) => typeLine.includes(t)) ?? "Other";
    balance.set(label, (balance.get(label) ?? 0) + card.count);
  }

  const curve = bucketCounts.map((count, i) => ({
    label: i === 7 ? "7+" : String(i),
    count,
  }));

  return { curve, balance: toSortedBars(balance) };
}

function analyzePokemon(cards: AnalysisCardInput[]): DeckAnalysis {
  const balance = new Map<string, number>();
  for (const card of cards) {
    const label = card.supertype || "Other";
    balance.set(label, (balance.get(label) ?? 0) + card.count);
  }
  return { curve: null, balance: toSortedBars(balance) };
}

function toSortedBars(map: Map<string, number>): AnalysisBar[] {
  return [...map.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}
