import type { GalleryDeck } from "./types";
import { borosTokens } from "./boros-tokens";
import { monoBlackMidrange } from "./mono-black-midrange";
import { simicRamp } from "./simic-ramp";

// Curated gallery content (ADR 0001). Static, typed, reviewed in the repo;
// CI proves every deck legal via gallery.test.ts.
// Pokémon entries (3 more) await TCGdex availability (ADR task 8 follow-up).
export const galleryDecks: GalleryDeck[] = [
  borosTokens,
  monoBlackMidrange,
  simicRamp,
];

export function findGalleryDeck(slug: string): GalleryDeck | undefined {
  return galleryDecks.find((d) => d.slug === slug);
}
