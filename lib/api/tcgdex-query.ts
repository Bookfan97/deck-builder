// Facet state → TCGdex list params (NDA-396). Pure and fetch-free: the
// Pokémon half of the catalog's translator seam (mirrors scryfall-query).
//
// Every param here was proven LIVE against api.tcgdex.net with negative
// controls (unknown params yield EMPTY results, so each probe fails loud):
//   name ✓  rarity ✓ (Common/Uncommon/Rare/Rare Holo/Amazing Rare/Promo)
//   set.id ✓  hp=gte:N & hp=lte:N ✓ (duplicate keys AND-combine: proven
//   17426 < each single bound; the comma form is dead)
// PRICE IS DELIBERATELY ABSENT (user decision "a" on NDA-396): 13 probed
// param shapes all fail, list briefs carry no pricing field, and per-id
// hydration would cost thousands of requests per search. Price lives on the
// card detail page only until the data source can filter it.

export interface PokemonFacets {
  /** TCGdex set id (case-significant: sv06 vs A1) */
  set?: string;
  /** Verified rarity strings only — unknown values yield zero results */
  rarity?: string;
  hpMin?: string;
  hpMax?: string;
}

export function hasAnyPokemonFacet(f: PokemonFacets): boolean {
  return Boolean(f.set || f.rarity || f.hpMin || f.hpMax);
}

/** Flat URL params → facets plus our in-page page (1-based, clamped). */
export function parsePokemonFacets(
  params: Record<string, string | string[] | undefined>,
): PokemonFacets & { page: number } {
  const str = (k: string) => {
    const v = params[k];
    return typeof v === "string" && v.trim() ? v : undefined;
  };
  const pageRaw = str("page");
  const page = pageRaw ? Math.max(1, parseInt(pageRaw, 10) || 1) : 1;
  return {
    set: str("set"),
    rarity: str("rarity"),
    hpMin: str("hpMin"),
    hpMax: str("hpMax"),
    page,
  };
}

const hpBound = (v: string | undefined, op: "gte" | "lte"): string | null => {
  const n = Number(v);
  if (!v || !Number.isFinite(n) || n < 0) return null;
  return `${op}:${n}`;
};

/**
 * Facets + free-text term → an encoded TCGdex list query string.
 * Duplicate `hp` keys are intentional — TCGdex ANDs them (proven live).
 * Non-numeric HP bounds are dropped rather than passed through.
 */
export function buildTcgdexQuery(q: string, f: PokemonFacets): string {
  const params = new URLSearchParams();
  const name = q.trim();
  if (name) params.set("name", name);
  if (f.set?.trim()) params.append("set.id", f.set.trim());
  if (f.rarity) params.set("rarity", f.rarity);
  const min = hpBound(f.hpMin, "gte");
  if (min) params.append("hp", min);
  const max = hpBound(f.hpMax, "lte");
  if (max) params.append("hp", max);
  return params.toString();
}
