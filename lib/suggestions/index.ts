// Synergy suggestions — pure functions: which of the deck's keywords to
// search with, and how to turn them into a Scryfall query.

/** Fixed vocabulary scanned in card text — also the route's allowlist. */
export const SYNERGY_KEYWORDS = [
  "token",
  "sacrifice",
  "counter",
  "graveyard",
  "mill",
  "exile",
  "draw",
  "scry",
  "artifact",
  "enchantment",
  "haste",
  "flying",
  "treasure",
] as const;

export type SynergyKeyword = (typeof SYNERGY_KEYWORDS)[number];

const MAX_KEYWORDS = 3;

/**
 * Top-N keywords by how often they appear across the deck's card texts
 * (oracle text + type line). Case-insensitive whole-word match.
 */
export function extractKeywords(texts: string[]): SynergyKeyword[] {
  const scores = new Map<SynergyKeyword, number>();
  const haystack = texts.join("\n").toLowerCase();

  for (const kw of SYNERGY_KEYWORDS) {
    const matches = haystack.match(new RegExp(`\\b${kw}\\b`, "g"));
    if (matches) scores.set(kw, matches.length);
  }

  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_KEYWORDS)
    .map(([kw]) => kw);
}

/**
 * Scryfall query: cards mentioning ANY deck keyword, Standard-legal only.
 * Keywords are validated against SYNERGY_KEYWORDS before reaching this.
 */
export function buildSuggestQuery(keywords: string[]): string {
  const safe = keywords.filter((k): k is SynergyKeyword =>
    (SYNERGY_KEYWORDS as readonly string[]).includes(k),
  );
  if (safe.length === 0) return "";
  const terms = safe.map((k) => `o:${k}`).join(" or ");
  return `(${terms}) f:standard`;
}
