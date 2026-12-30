import type { GalleryDeck } from "./types";
import { borosTokens } from "./boros-tokens";
import { monoBlackMidrange } from "./mono-black-midrange";
import { simicRamp } from "./simic-ramp";
import { dragapultDusknoir } from "./dragapult-dusknoir";
import { ragingBoltAncients } from "./raging-bolt-ancients";
import { megaGardevoir } from "./mega-gardevoir";
import { monoGreenLandfall } from "./mono-green-landfall";
import { festivalLead } from "./festival-lead";
import { basicBox } from "./basic-box";

// Curated gallery content (ADR 0001). Static, typed, reviewed in the repo;
// CI proves every deck legal via gallery.test.ts (9 entries: 4 Magic,
// 5 Pokémon). Pokémon entries carry TCGdex-native canonical ids and price
// live through the dual-shape converter (ADR 0003).
export const galleryDecks: GalleryDeck[] = [
  borosTokens,
  monoBlackMidrange,
  simicRamp,
  dragapultDusknoir,
  ragingBoltAncients,
  megaGardevoir,
  monoGreenLandfall,
  festivalLead,
  basicBox,
];

export function findGalleryDeck(slug: string): GalleryDeck | undefined {
  return galleryDecks.find((d) => d.slug === slug);
}
