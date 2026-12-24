// Pro deep analysis (NDA-308, strategy §4): meta comparison, upgrade
// suggestions, and win-condition / curve-health scoring. Pure heuristics over
// the same card data the free analysis uses — the Pro gate lives at the
// render boundary (lib/billing/deep-analysis), never in this module, so the
// free curve/balance in ./index.ts stays untouched and ungated.

import type { MetaArchetype } from "@/content/meta/types";

/** What the deep pass needs from a card; StoredCard is structurally assignable. */
export interface DeckCardDeepInput {
  name: string;
  count: number;
  /** MTG: type line ("Creature — Bear"); Pokémon: "Pokémon — Stage 2 — ex" */
  subtitle?: string;
  cmc?: number;
}

export interface ScoreCheck {
  label: string;
  pass: boolean;
  /** The measured value, so the UI shows numbers not vibes */
  detail: string;
}

export interface DeckScore {
  /** 0–100, rounded share of checks passed */
  score: number;
  checks: ScoreCheck[];
}

export interface MetaUpgrade {
  name: string;
  /** Copies the archetype runs that the deck is missing */
  deficit: number;
}

export interface MetaComparison {
  archetype: MetaArchetype;
  /** Matched copies / archetype copies, 0–100 */
  overlapPercent: number;
  /** First `UPGRADE_LIMIT` deficits, biggest first */
  upgrades: MetaUpgrade[];
  /** Total deficits before the cap, for a "+N more" line */
  upgradesTotal: number;
}

const UPGRADE_LIMIT = 6;

function norm(name: string): string {
  return name.trim().toLowerCase();
}

function typeLine(card: DeckCardDeepInput): string {
  // "Instant // Sorcery" — count the first face only, as analyzeDeck does.
  return (card.subtitle ?? "").split("//")[0];
}

function supertype(card: DeckCardDeepInput): string {
  return (card.subtitle ?? "").split(" — ")[0];
}

/**
 * Closest meta archetype by copy-weighted overlap, plus the cards to add to
 * reach its list. Returns null when the snapshot has no pool for this
 * game+format (MTG Pioneer/Modern today) — the caller shows an honest empty
 * state rather than comparing against Standard by accident.
 */
export function compareToMeta(
  game: string,
  format: string,
  cards: DeckCardDeepInput[],
  archetypes: MetaArchetype[],
): MetaComparison | null {
  const pool = archetypes.filter((a) => a.game === game && a.format === format);
  if (pool.length === 0) return null;

  const own = new Map<string, number>();
  for (const card of cards) {
    own.set(norm(card.name), (own.get(norm(card.name)) ?? 0) + card.count);
  }

  let best: MetaComparison | null = null;
  for (const archetype of pool) {
    let matched = 0;
    let total = 0;
    const upgrades: MetaUpgrade[] = [];
    for (const key of archetype.cards) {
      total += key.count;
      const have = own.get(norm(key.name)) ?? 0;
      matched += Math.min(have, key.count);
      if (have < key.count) upgrades.push({ name: key.name, deficit: key.count - have });
    }
    if (total === 0) continue;
    upgrades.sort((a, b) => b.deficit - a.deficit || a.name.localeCompare(b.name));
    const comparison: MetaComparison = {
      archetype,
      overlapPercent: Math.round((matched / total) * 100),
      upgrades: upgrades.slice(0, UPGRADE_LIMIT),
      upgradesTotal: upgrades.length,
    };
    if (!best || comparison.overlapPercent > best.overlapPercent) best = comparison;
  }
  return best;
}

function score(checks: ScoreCheck[]): DeckScore {
  const passed = checks.filter((c) => c.pass).length;
  return { score: Math.round((passed / checks.length) * 100), checks };
}

/**
 * MTG: threats, a way to close, redundancy. Deliberately a heuristic — it
 * reads counts off type lines and mana values, it does not know what a card
 * does. The checks and their numbers are always shown next to the score.
 */
function winConditionMtg(cards: DeckCardDeepInput[]): DeckScore {
  let creatures = 0;
  let finishers = 0;
  let cheap = 0;
  for (const card of cards) {
    const line = typeLine(card);
    if (line.includes("Land")) continue;
    if (line.includes("Creature")) creatures += card.count;
    const cmc = card.cmc ?? 0;
    if (cmc >= 5) finishers += card.count;
    if (cmc <= 2) cheap += card.count;
  }
  const closes = finishers >= 1 || cheap >= 14;
  return score([
    { label: "Threats", pass: creatures >= 8, detail: `${creatures} creatures` },
    {
      label: "A way to close",
      pass: closes,
      detail:
        finishers >= 1
          ? `${finishers} cards at mana value 5+`
          : cheap >= 14
            ? `${cheap} cards at mana value ≤ 2 (low-curve plan)`
            : "no finisher and no aggressive curve",
    },
    {
      label: "Redundancy",
      pass: creatures >= 16 || finishers >= 2,
      detail: `${creatures} creatures / ${finishers} finishers`,
    },
  ]);
}

/** Pokémon: attackers, heavy hitters, the basics to start with. */
function winConditionPokemon(cards: DeckCardDeepInput[]): DeckScore {
  let pokemon = 0;
  let heavy = 0;
  let basics = 0;
  for (const card of cards) {
    if (supertype(card) !== "Pokémon") continue;
    pokemon += card.count;
    const sub = card.subtitle ?? "";
    if (sub.includes(" ex") || sub.includes("Stage")) heavy += card.count;
    if (sub.includes("Basic")) basics += card.count;
  }
  return score([
    { label: "Attackers", pass: pokemon >= 8, detail: `${pokemon} Pokémon` },
    { label: "Heavy hitters", pass: heavy >= 4, detail: `${heavy} ex/Stage Pokémon` },
    { label: "Setup", pass: basics >= 4, detail: `${basics} Basic Pokémon` },
  ]);
}

/** How the deck wins — Pro (strategy §4); the free tier only shows counts. */
export function scoreWinCondition(
  game: "mtg" | "pokemon",
  cards: DeckCardDeepInput[],
): DeckScore {
  return game === "mtg" ? winConditionMtg(cards) : winConditionPokemon(cards);
}

function curveHealthMtg(cards: DeckCardDeepInput[]): DeckScore {
  let total = 0;
  let lands = 0;
  let early = 0;
  let big = 0;
  let nonland = 0;
  for (const card of cards) {
    total += card.count;
    const line = typeLine(card);
    if (line.includes("Land")) {
      lands += card.count;
      continue;
    }
    nonland += card.count;
    const cmc = card.cmc ?? 0;
    if (cmc <= 3) early += card.count;
    if (cmc >= 6) big += card.count;
  }
  const landPct = total > 0 ? Math.round((lands / total) * 100) : 0;
  const bigPct = nonland > 0 ? Math.round((big / nonland) * 100) : 100;
  return score([
    {
      label: "Mana base",
      pass: total > 0 && lands / total >= 0.33 && lands / total <= 0.47,
      detail: `${lands} lands (${landPct}%)`,
    },
    { label: "Early plays", pass: early >= 8, detail: `${early} cards at mana value ≤ 3` },
    {
      label: "Top-end balance",
      pass: bigPct <= 40,
      detail: `${big} cards at mana value 6+ (${bigPct}% of nonlands)`,
    },
  ]);
}

/**
 * Pokémon has no mana curve (the free analysis renders none), so curve health
 * reads the energy line and the Pokémon/Trainer split instead.
 */
function curveHealthPokemon(cards: DeckCardDeepInput[]): DeckScore {
  let total = 0;
  let energy = 0;
  let pokemon = 0;
  let trainers = 0;
  for (const card of cards) {
    total += card.count;
    const sup = supertype(card);
    if (sup === "Energy") energy += card.count;
    else if (sup === "Pokémon") pokemon += card.count;
    else if (sup === "Trainer") trainers += card.count;
  }
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);
  const energyPct = pct(energy);
  return score([
    {
      label: "Energy line",
      pass: energyPct >= 10 && energyPct <= 30,
      detail: `${energy} energy (${energyPct}%)`,
    },
    {
      label: "Pokémon count",
      pass: pct(pokemon) >= 20 && pct(pokemon) <= 40,
      detail: `${pokemon} Pokémon (${pct(pokemon)}%)`,
    },
    {
      label: "Trainer support",
      pass: pct(trainers) >= 30,
      detail: `${trainers} Trainers (${pct(trainers)}%)`,
    },
  ]);
}

/** Curve health — Pro (strategy §4); the free tier only shows the raw bars. */
export function scoreCurveHealth(
  game: "mtg" | "pokemon",
  cards: DeckCardDeepInput[],
): DeckScore {
  return game === "mtg" ? curveHealthMtg(cards) : curveHealthPokemon(cards);
}
