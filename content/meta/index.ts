import type { MetaArchetype } from "./types";
import { mtgStandardMeta } from "./mtg-standard";
import { pokemonStandardMeta } from "./pokemon-standard";

export type { MetaArchetype, MetaCard } from "./types";

/** Every curated archetype in the snapshot (ADR 0007). */
export const metaArchetypes: MetaArchetype[] = [
  ...mtgStandardMeta,
  ...pokemonStandardMeta,
];

/**
 * Archetypes for one game+format, best share first. Empty when the snapshot
 * has no coverage for that combination (MTG Pioneer/Modern today) — the UI
 * shows an honest empty state instead of comparing against the wrong pool.
 */
export function findMetaArchetypes(game: string, format: string): MetaArchetype[] {
  return metaArchetypes
    .filter((a) => a.game === game && a.format === format)
    .sort((a, b) => b.sharePercent - a.sharePercent);
}
