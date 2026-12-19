import type { GalleryDeck } from "./types";
import { borosTokens } from "./boros-tokens";
import { monoBlackMidrange } from "./mono-black-midrange";
import { simicRamp } from "./simic-ramp";
import { dragapultDusknoir } from "./dragapult-dusknoir";
import { ragingBoltAncients } from "./raging-bolt-ancients";
import { megaGardevoir } from "./mega-gardevoir";

// Curated gallery content (ADR 0001). Static, typed, reviewed in the repo;
// CI proves every deck legal via gallery.test.ts (6 entries: 3 Magic,
// 3 Pokémon). Pokémon entries carry TCGdex-native canonical ids and price
// live through the dual-shape converter (ADR 0003).
export const galleryDecks: GalleryDeck[] = [
  borosTokens,
  monoBlackMidrange,
  simicRamp,
  dragapultDusknoir,
  ragingBoltAncients,
  megaGardevoir,
];

export function findGalleryDeck(slug: string): GalleryDeck | undefined {
  return galleryDecks.find((d) => d.slug === slug);
}
