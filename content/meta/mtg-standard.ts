import type { MetaArchetype } from "./types";

// Curated Standard snapshot (NDA-308, ADR 0007): three leading Magic
// archetypes by share of top finishes in a trailing 7-day window, captured
// 2026-12-24 from yestcg.com. Main deck only; basic lands stripped so
// overlap measures card choices, not mana bases.

const AS_OF = "2026-12-24";
const SOURCE = "yestcg.com Standard top finishes (trailing 7 days)";

export const mtgStandardMeta: MetaArchetype[] = [
  {
    slug: "azorius-momo",
    name: "Azorius Momo",
    game: "mtg",
    format: "standard",
    sharePercent: 21.6,
    asOf: AS_OF,
    source: SOURCE,
    cards: [
      { name: "Floodfarm Verge", count: 4 },
      { name: "Gleaming Bastion", count: 4 },
      { name: "Hallowed Fountain", count: 4 },
      { name: "Multiversal Passage", count: 2 },
      { name: "Guiding Hydra", count: 1 },
      { name: "Momo, Friendly Flier", count: 4 },
      { name: "Nurturing Pixie", count: 1 },
      { name: "Quantum Riddler", count: 4 },
      { name: "Sage of the Skies", count: 4 },
      { name: "Starfield Shepherd", count: 4 },
      { name: "Steamcore Scholar", count: 4 },
      { name: "The Wondrous Wasp", count: 2 },
      { name: "Daydream", count: 4 },
      { name: "Erode", count: 1 },
      { name: "Practiced Offense", count: 4 },
      { name: "Seam Rip", count: 2 },
      { name: "Springleaf Drum", count: 4 },
    ],
  },
  {
    slug: "mono-green-aggro",
    name: "Mono Green Aggro",
    game: "mtg",
    format: "standard",
    sharePercent: 10.8,
    asOf: AS_OF,
    source: SOURCE,
    cards: [
      { name: "Ba Sing Se", count: 3 },
      { name: "Cavern of Souls", count: 1 },
      { name: "Elven Passage", count: 4 },
      { name: "Escape Tunnel", count: 1 },
      { name: "Fabled Passage", count: 4 },
      { name: "Carnivorous Cultivator", count: 4 },
      { name: "Icetill Explorer", count: 4 },
      { name: "Llanowar Elves", count: 4 },
      { name: "Mightform Harmonizer", count: 4 },
      { name: "Mossborn Hydra", count: 3 },
      { name: "Sazh's Chocobo", count: 4 },
      { name: "Esper Origins", count: 2 },
      { name: "Earthbender Ascension", count: 4 },
      { name: "Lumbering Worldwagon", count: 1 },
      { name: "Meltstrider's Resolve", count: 2 },
      { name: "Sapling Nursery", count: 2 },
    ],
  },
  {
    slug: "red-deck-wins",
    name: "Red Deck Wins",
    game: "mtg",
    format: "standard",
    sharePercent: 8.1,
    asOf: AS_OF,
    source: SOURCE,
    cards: [
      { name: "Quark's Bar", count: 4 },
      { name: "Rockface Village", count: 4 },
      { name: "Soulstone Sanctuary", count: 2 },
      { name: "Captain James T. Kirk", count: 4 },
      { name: "Hired Claw", count: 4 },
      { name: "Inti, Seneschal of the Sun", count: 1 },
      { name: "Master of Barbs", count: 4 },
      { name: "Nova Hellkite", count: 3 },
      { name: "Samut, Hazoret's Champion", count: 2 },
      { name: "Stadium Headliner", count: 4 },
      { name: "Sunspine Lynx", count: 4 },
      { name: "Tokka & Rahzar, Terrible Twos", count: 2 },
      { name: "Burst Lightning", count: 3 },
      { name: "Torch the Tower", count: 2 },
      { name: "The Naked Time", count: 4 },
    ],
  },
];
