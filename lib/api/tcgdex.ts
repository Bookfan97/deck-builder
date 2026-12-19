// TCGdex client — USD prices for Pokémon cards (ADR 0001 task 8).
//
// Shape verified live 2026-12-18 against research_notes/Pre-built decks and
// deck pricing/Pokemon price source.md (branch research/pokemon-price-source):
// no auth, `pricing.tcgplayer` carries per-variant `marketPrice` in USD with
// a same-day `updated`; basic energies resolve but carry no pricing. Their
// FAQ asks consumers to cache — the pricing layer's 24h `use cache` entry is
// that cache. Note the API host is api.tcgdex.net (the .dev host the ADR
// block cited answers 404 for every route).

const BASE_URL = "https://api.tcgdex.net/v2/en";
const HEADERS = {
  "User-Agent": "deck-builder/1.0 (https://github.com/Bookfan97/deck-builder)",
};
/** ADR task 8: never more than 5 TCGdex requests in flight. */
const MAX_IN_FLIGHT = 5;

// pokemontcg.io set id -> TCGdex set id, for shapes the padding rules cannot
// express. Both sides checked against GET /v2/en/sets (221 sets).
const SET_OVERRIDES: Record<string, string> = {
  zsv10pt5: "sv10.5b", // Black Bolt
  "30c": "30th",
};

/**
 * pokemontcg.io card id → TCGdex card id, or null when the shape is unknown
 * (the caller degrades to an unpriced card). Dual-shape by design (ADR 0003):
 * both id shapes are stored in the wild — pokemontcg-shaped from decks saved
 * before the migration, TCGdex-shaped after — so this must be total over both.
 *
 * Rules verified live against all 32 gallery ids and the TCGdex set list:
 * the set segment zero-pads when unpadded (`me1` → `me01`, `sv6` → `sv06`),
 * `pt` becomes a decimal (`sv6pt5` → `sv06.5`), already-TCGdex set forms
 * (letter-only `sve`, padded `sv06`, dotted `sv06.5`, override targets like
 * `30th`) pass through unchanged, and the localId always zero-pads to 3
 * digits (`sv06-70` → `sv06-070`).
 *
 * The ADR's "set/collector fallback" is subsumed here: the id encodes set +
 * collector number, and an unmapped set has no TCGdex id under either key —
 * both paths end at null.
 */
export function toTcgdexId(pokeId: string): string | null {
  const split = pokeId.lastIndexOf("-");
  if (split <= 0) return null;
  let set = pokeId.slice(0, split);
  const num = pokeId.slice(split + 1);

  if (SET_OVERRIDES[set]) {
    set = SET_OVERRIDES[set];
  } else if (!isTcgdexSetForm(set)) {
    const m = set.match(/^([a-z]+)(\d+)(?:pt(\d+))?$/);
    if (!m) return null;
    set = m[3]
      ? `${m[1]}${m[2].padStart(2, "0")}.${m[3]}`
      : `${m[1]}${m[2].padStart(2, "0")}`;
  }
  if (!/^\d+$/.test(num)) return null;
  return `${set}-${num.padStart(3, "0")}`;
}

/** Set segments already in TCGdex form: pass through instead of re-mapping. */
function isTcgdexSetForm(s: string): boolean {
  return (
    /^[a-z]+$/.test(s) || // letter-only (sve)
    /^[a-z]+\d{2}$/.test(s) || // padded (sv06, me01, sv10)
    /^[a-z]+\d{2}\.\d+[a-z]?$/.test(s) || // dotted (sv06.5, sv10.5b)
    Object.values(SET_OVERRIDES).includes(s) // override targets (30th)
  );
}

interface TcgdexCard {
  pricing?: {
    tcgplayer?: {
      normal?: { marketPrice?: number };
      holofoil?: { marketPrice?: number };
    };
  };
}

/** Normal printing first (Scryfall `usd` semantics), holofoil as fallback. */
function priceOf(card: TcgdexCard): number | null {
  const p =
    card.pricing?.tcgplayer?.normal?.marketPrice ??
    card.pricing?.tcgplayer?.holofoil?.marketPrice;
  return typeof p === "number" ? p : null;
}

/**
 * USD price per pokemontcg.io id. Resolves in batches of MAX_IN_FLIGHT.
 * A missing card (404) or a card with no pricing (basic energies) is a
 * legitimate null; any other failure throws so the caller can degrade
 * without caching an outage as "everything is free".
 */
export async function getUsdPrices(
  ids: string[],
): Promise<Map<string, number | null>> {
  const out = new Map<string, number | null>();
  const unique = [...new Set(ids)];
  for (let i = 0; i < unique.length; i += MAX_IN_FLIGHT) {
    const chunk = unique.slice(i, i + MAX_IN_FLIGHT);
    const prices = await Promise.all(
      chunk.map(async (id) => {
        const tcgId = toTcgdexId(id);
        if (!tcgId) return null;
        const res = await fetch(`${BASE_URL}/cards/${tcgId}`, { headers: HEADERS });
        if (res.status === 404) return null;
        if (!res.ok) throw new Error(`TCGdex ${res.status} for ${tcgId}`);
        return priceOf((await res.json()) as TcgdexCard);
      }),
    );
    chunk.forEach((id, index) => out.set(id, prices[index]));
  }
  return out;
}
