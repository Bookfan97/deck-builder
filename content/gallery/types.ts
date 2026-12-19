import type { StoredCard } from "@/lib/decks";

// The deck view's existing card object shape (ADR 0001, Feature design):
// display fields are stored inline so the copy flow hands objects straight
// to DeckBuilder with no hydration step. `set`/`collectorNumber` back the
// PTCGL export round-trip; prices resolve from the canonical id (ADR 0003
// dual-shape converter).
export type GalleryCard = StoredCard;

export interface GalleryDeck {
  /** Unique across files; used by /decks/new?gallery= prefill */
  slug: string;
  name: string;
  game: "mtg" | "pokemon";
  format: "standard";
  archetype: string;
  /** One paragraph */
  blurb: string;
  cards: GalleryCard[];
}
