// Meta snapshot types (NDA-308, ADR 0007). The snapshot is curated typed
// content in the repo — the same shape ADR 0001 chose for the gallery —
// because no keyless live metagame API exists. Cards exclude basic lands
// and basic energy: overlap and upgrades compare real card choices only.

export interface MetaCard {
  name: string;
  count: number;
}

export interface MetaArchetype {
  /** Unique across files; test identity for the snapshot pool */
  slug: string;
  name: string;
  game: "mtg" | "pokemon";
  format: string;
  /** Share of top finishes in the source's trailing 7-day window */
  sharePercent: number;
  /** ISO date the snapshot was captured (shown in the UI, like price as-of) */
  asOf: string;
  /** Where the snapshot came from, for the honest-source line */
  source: string;
  /** Main deck only, basics/energy stripped, 60-card lists */
  cards: MetaCard[];
}
