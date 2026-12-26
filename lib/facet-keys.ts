// The canonical catalog facet-key list (NDA-397 review): every URL key
// either game's filter panel can emit. hasFacetKeys (restore rules) reads
// THIS — adding a facet starts here so persistence can never silently miss
// it. The per-game parsers (scryfall-query/tcgdex-query) keep their own
// game-specific semantics (typeExclude boolean, hp operator strings), and
// cardsHref sets values explicitly for readable URL order — both are
// deliberate, but this file is the one place the FULL key set is listed.
export const FACET_KEYS = [
  "type",
  "not",
  "ci",
  "set",
  "rarity",
  "usdMin",
  "usdMax",
  "hpMin",
  "hpMax",
] as const;
