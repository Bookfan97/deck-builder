import type { GalleryDeck } from "./types";

// Curated entry; engine legality + live existence proven by gallery.test.ts.
export const megaGardevoir: GalleryDeck = {
  slug: "mega-gardevoir",
  name: "Mega Gardevoir",
  game: "pokemon",
  format: "standard",
  archetype: "Midrange",
  blurb: "Candy into Mega Gardevoir ex and swing for one all day. Psychic tempo that never runs out of gas.",
  cards: [
    { id: "me1-58", name: "Ralts", subtitle: "Pokémon — Basic", image: "https://images.pokemontcg.io/me1/58.png", count: 4, set: "MEG", collectorNumber: "58", regulationMark: "I" },
    { id: "me1-59", name: "Kirlia", subtitle: "Pokémon — Stage 1", image: "https://images.pokemontcg.io/me1/59.png", count: 4, set: "MEG", collectorNumber: "59", regulationMark: "I" },
    { id: "me1-60", name: "Mega Gardevoir ex", subtitle: "Pokémon — Stage 2 — MEGA — ex", image: "https://images.pokemontcg.io/me1/60.png", count: 4, set: "MEG", collectorNumber: "60", regulationMark: "I" },
    { id: "sv6pt5-38", name: "Fezandipiti ex", subtitle: "Pokémon — Basic — ex", image: "https://images.pokemontcg.io/sv6pt5/38.png", count: 3, set: "SFA", collectorNumber: "38", regulationMark: "H" },
    { id: "sv6-141", name: "Bloodmoon Ursaluna ex", subtitle: "Pokémon — Basic — ex", image: "https://images.pokemontcg.io/sv6/141.png", count: 2, set: "TWM", collectorNumber: "141", regulationMark: "H" },
    { id: "sv5-144", name: "Buddy-Buddy Poffin", subtitle: "Trainer — Item", image: "https://images.pokemontcg.io/sv5/144.png", count: 4, set: "TEF", collectorNumber: "144", regulationMark: "H" },
    { id: "me1-131", name: "Ultra Ball", subtitle: "Trainer — Item", image: "https://images.pokemontcg.io/me1/131.png", count: 4, set: "MEG", collectorNumber: "131", regulationMark: "I" },
    { id: "me1-125", name: "Rare Candy", subtitle: "Trainer — Item", image: "https://images.pokemontcg.io/me1/125.png", count: 3, set: "MEG", collectorNumber: "125", regulationMark: "I" },
    { id: "sv6pt5-61", name: "Night Stretcher", subtitle: "Trainer — Item", image: "https://images.pokemontcg.io/sv6pt5/61.png", count: 4, set: "SFA", collectorNumber: "61", regulationMark: "H" },
    { id: "me1-114", name: "Boss's Orders", subtitle: "Trainer — Supporter", image: "https://images.pokemontcg.io/me1/114.png", count: 4, set: "MEG", collectorNumber: "114", regulationMark: "I" },
    { id: "me3-76", name: "Judge", subtitle: "Trainer — Supporter", image: "https://images.scrydex.com/pokemon/me3-76/small", count: 3, set: "POR", collectorNumber: "76", regulationMark: "J" },
    { id: "me1-123", name: "Pokémon Center Lady", subtitle: "Trainer — Supporter", image: "https://images.pokemontcg.io/me1/123.png", count: 3, set: "MEG", collectorNumber: "123", regulationMark: "I" },
    { id: "sv6-145", name: "Carmine", subtitle: "Trainer — Supporter", image: "https://images.pokemontcg.io/sv6/145.png", count: 3, set: "TWM", collectorNumber: "145", regulationMark: "H" },
    { id: "sv5-157", name: "Prime Catcher", subtitle: "Trainer — Item — ACE SPEC", image: "https://images.pokemontcg.io/sv5/157.png", count: 1, set: "TEF", collectorNumber: "157", regulationMark: "H" },
    { id: "sv8-173", name: "Drasna", subtitle: "Trainer — Supporter", image: "https://images.pokemontcg.io/sv8/173.png", count: 1, set: "SSP", collectorNumber: "173", regulationMark: "H" },
    { id: "sv6pt5-56", name: "Cassiopeia", subtitle: "Trainer — Supporter", image: "https://images.pokemontcg.io/sv6pt5/56.png", count: 1, set: "SFA", collectorNumber: "56", regulationMark: "H" },
    { id: "sve-13", name: "Basic Psychic Energy", subtitle: "Energy — Basic", image: "https://images.pokemontcg.io/sve/13.png", count: 12, set: "SVE", collectorNumber: "13", basicEnergy: true },
  ],
};
