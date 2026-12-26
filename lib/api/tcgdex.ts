// TCGdex client — the Pokémon card source (ADR 0003) and USD price source
// (ADR 0001 task 8).
//
// Shapes verified live 2026-12-18: no auth; search returns CardBrief only
// ({id, localId, name, image}), so searchCards hydrates full cards per id
// (max MAX_IN_FLIGHT in flight, Next fetch cache 24h); card-level `set`
// objects lack the PTCGL code, so withSetCodes() fetches each distinct set
// (the /sets list also lacks codes — only /sets/{id} has abbreviation.official).
// Prices live at `pricing.tcgplayer` with per-variant marketPrice in USD.
// Their FAQ asks consumers to cache — the fetch revalidations below and the
// pricing layer's 24h `use cache` entry are that cache. Note the API host is
// api.tcgdex.net (the .dev host the old ADR block cited 404s every route).

const BASE_URL = "https://api.tcgdex.net/v2/en";
const HEADERS = {
  "User-Agent": "deck-builder/1.0 (https://github.com/Bookfan97/deck-builder)",
};
/** Never more than 5 TCGdex requests in flight (ADR task 8 policy). */
const MAX_IN_FLIGHT = 5;
/** One search returns at most this many cards — bounds hydration work. */
const SEARCH_RESULT_LIMIT = 30;
/** Printings considered by an import name lookup. */
const NAME_LOOKUP_LIMIT = 25;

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

/**
 * Ordered id candidates for one stored card id (NDA-434). Live-probed
 * 2026-12-26: TCGdex keeps 91 classic set codes unpadded (`base1`, `xy1`,
 * `bw1`, `swsh1` … every set through SWSH) with raw localIds (`base1-6`,
 * `xy1-5` → 200; `base1-006`, `xy1-005` → 404), while modern sets are
 * padded both ways (`sv01-005` → 200, `sv01-5` → 404) and a few legacy
 * pokemontcg sets map to padded TCGdex forms (`me1` → `me01`, `sv1` →
 * `sv01`; `me1`/`sv1` are absent upstream). Shape alone cannot tell the
 * eras apart, so callers walk these candidates until one resolves: the
 * legacy mapping first (right for modern ids), then the raw stored id
 * (right for classic native ids), then each mixed padding. Invalid input
 * still yields no candidates at all — never a fetch on garbage.
 */
export function tcgdexIdCandidates(pokeId: string): string[] {
  const primary = toTcgdexId(pokeId);
  if (!primary) return [];
  const out: string[] = [];
  const push = (v: string) => {
    if (!out.includes(v)) out.push(v);
  };
  push(primary);
  push(pokeId);
  const split = pokeId.lastIndexOf("-");
  const num = pokeId.slice(split + 1);
  if (split > 0 && /^\d+$/.test(num)) {
    push(`${pokeId.slice(0, split)}-${num.padStart(3, "0")}`);
    push(`${primary.slice(0, primary.lastIndexOf("-"))}-${num}`);
  }
  return out;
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

/** A full TCGdex card object (search hydrates these from CardBrief ids). */
// A `type` (not `interface`) so it carries an implicit index signature and
// stays assignable to toResult's Record<string, unknown> parameter.
export type TcgdexCard = {
  id: string;
  name: string;
  localId?: string;
  image?: string;
  category?: string;
  stage?: string | null;
  suffix?: string | null;
  trainerType?: string | null;
  energyType?: string | null;
  rarity?: string | null;
  regulationMark?: string | null;
  hp?: string | number;
  types?: string[];
  /** Pokémon: attacks as served by TCGdex (NDA-394 — the API always
   *  returned these; the type just never declared them). */
  attacks?: Array<{
    cost?: string[];
    name: string;
    damage?: string | number;
    effect?: string;
  }>;
  /** Ability / Poké-Power style text; the rules text lives in `effect`. */
  abilities?: Array<{
    type?: string;
    name: string;
    effect?: string;
    text?: string;
  }>;
  /** Trainer / Item / Stadium rules text (top-level on non-Pokémon cards). */
  effect?: string;
  set?: { id?: string; name?: string; abbreviation?: { official?: string } };
  pricing?: {
    tcgplayer?: {
      normal?: { marketPrice?: number };
      holofoil?: { marketPrice?: number };
    };
  };
};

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
        // Same era failover as getCard (NDA-434): classic stored ids only
        // resolve under their raw TCGdex shape.
        for (const tcgId of tcgdexIdCandidates(id)) {
          const res = await fetch(`${BASE_URL}/cards/${tcgId}`, {
            headers: HEADERS,
          });
          if (res.status === 404) continue;
          if (!res.ok) throw new Error(`TCGdex ${res.status} for ${tcgId}`);
          return priceOf((await res.json()) as TcgdexCard);
        }
        return null;
      }),
    );
    chunk.forEach((id, index) => out.set(id, prices[index]));
  }
  return out;
}

async function getJson<T>(url: string, revalidate: number): Promise<T> {
  const res = await fetch(url, { headers: HEADERS, next: { revalidate } });
  if (!res.ok) throw new Error(`TCGdex ${res.status} for ${url}`);
  return (await res.json()) as T;
}

/** Full cards for brief ids, preserving id order, MAX_IN_FLIGHT per batch. */
async function hydrate(ids: string[]): Promise<TcgdexCard[]> {
  const out: TcgdexCard[] = [];
  for (let i = 0; i < ids.length; i += MAX_IN_FLIGHT) {
    const chunk = ids.slice(i, i + MAX_IN_FLIGHT);
    out.push(
      ...(await Promise.all(
        chunk.map((id) =>
          // Some brief ids are LITERALLY percent-encoded (e.g. "exu-%3F",
          // Unown ?) — interpolating raw makes the server decode %3F into
          // "?" and 404 the whole search (NDA-396 verify: rarity=Rare page 1).
          // Encode so the literal "%3F" reaches the server as "%253F".
          getJson<TcgdexCard>(
            `${BASE_URL}/cards/${encodeURIComponent(id)}`,
            86400,
          ),
        ),
      )),
    );
  }
  return out;
}

/**
 * Attach PTCGL set codes (`set.abbreviation.official`) — card objects and
 * the /sets list both lack them, so each distinct set is fetched (24h
 * cached). An unfetchable set degrades to no code (export lines lose the
 * set, never the deck).
 */
async function withSetCodes(cards: TcgdexCard[]): Promise<TcgdexCard[]> {
  const setIds = [
    ...new Set(
      cards.map((c) => c.set?.id).filter((x): x is string => Boolean(x)),
    ),
  ];
  const codes = new Map<string, string>();
  for (let i = 0; i < setIds.length; i += MAX_IN_FLIGHT) {
    const chunk = setIds.slice(i, i + MAX_IN_FLIGHT);
    const found = await Promise.all(
      chunk.map(async (id): Promise<readonly [string, string]> => {
        try {
          const s = await getJson<{ abbreviation?: { official?: string } }>(
            `${BASE_URL}/sets/${id}`,
            86400,
          );
          return [id, s.abbreviation?.official ?? ""];
        } catch {
          return [id, ""];
        }
      }),
    );
    for (const [id, code] of found) codes.set(id, code);
  }
  return cards.map((c) => {
    const code = c.set?.id ? codes.get(c.set.id) : undefined;
    return code && c.set
      ? { ...c, set: { ...c.set, abbreviation: { official: code } } }
      : c;
  });
}

/**
 * Paged search over the FULL filtered set (NDA-396): TCGdex list responses
 * carry no total and no count header (probed — headers, meta and count
 * params all absent; the docs domain is dead), so exact counts come from
 * fetching the whole filtered brief list once (measured worst case: 23,919
 * cards ≈ 2.4MB, under the 1h fetch cache) and paginating in-page. Only the
 * visible page's ids get hydrated (≤ pageSize GETs — same cost shape as the
 * old top-30 search). Out-of-range pages clamp to the real last page.
 */
export const POKEMON_PAGE_SIZE = 48;

export async function searchCardsPaged(
  query: string,
  page = 1,
  pageSize = POKEMON_PAGE_SIZE,
): Promise<{ cards: TcgdexCard[]; total: number; page: number }> {
  if (!query) return { cards: [], total: 0, page: 1 };
  const res = await fetch(
    `${BASE_URL}/cards?${query}&pagination:itemsPerPage=50000`,
    { headers: HEADERS, next: { revalidate: 3600 } },
  );
  if (res.status === 404) return { cards: [], total: 0, page: 1 };
  if (!res.ok) throw new Error(`TCGdex ${res.status} for search`);
  const briefs = (await res.json()) as Array<{ id: string }>;
  const total = briefs.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const effective = Math.min(Math.max(1, page), totalPages);
  const ids = briefs
    .slice((effective - 1) * pageSize, effective * pageSize)
    .map((b) => b.id);
  if (ids.length === 0) return { cards: [], total, page: effective };
  const full = await hydrate(ids);
  return { cards: await withSetCodes(full), total, page: effective };
}

/**
 * Card detail lookup (ADR 0003 AC-2): resolves EITHER stored id shape
 * through the dual-shape converter, so pokemontcg-shaped ids saved before
 * the migration keep their bookmarked `/cards/pokemon/{id}` URLs working.
 * 404 and unmappable ids return null (the route renders notFound); other
 * failures throw so the page shows its honest error state. Set codes are
 * not fetched — the detail page renders no set data.
 */
export async function getCard(id: string): Promise<TcgdexCard | null> {
  // Try each era's id shape until one resolves (NDA-434, NDA candidates).
  for (const tcgId of tcgdexIdCandidates(id)) {
    const res = await fetch(`${BASE_URL}/cards/${tcgId}`, {
      headers: HEADERS,
      next: { revalidate: 86400 },
    });
    if (res.status === 404) continue;
    if (!res.ok) throw new Error(`TCGdex ${res.status} for ${tcgId}`);
    return (await res.json()) as TcgdexCard;
  }
  return null;
}

/**
 * Card search (ADR 0003 AC-1): TCGdex returns CardBrief only, so this
 * hydrates full cards for the top SEARCH_RESULT_LIMIT hits and enriches
 * them with set codes — consumers receive the same full-card shape
 * pokemontcg.io used to return, so `toResult` stays the single mapping
 * point. Bounded work: 1 search + ≤30 card GETs + one GET per distinct
 * set, all fetch-cached (1h search / 24h cards and sets).
 */
export async function searchCards(query: string): Promise<TcgdexCard[]> {
  const q = query.trim();
  if (!q) return [];
  const params = new URLSearchParams({
    name: q,
    "pagination:itemsPerPage": String(SEARCH_RESULT_LIMIT),
  });
  const briefs = await getJson<Array<{ id: string }>>(
    `${BASE_URL}/cards?${params}`,
    3600,
  );
  if (briefs.length === 0) return [];
  return withSetCodes(await hydrate(briefs.map((b) => b.id)));
}

/**
 * Deck-import lookup mirroring pokemontcg.io's findByName: laxist name
 * search, case-insensitive exact-name filter, preferring the requested
 * PTCGL set code when given. Null when nothing matches.
 */
export async function findByName(
  name: string,
  setCode?: string,
): Promise<{ card: TcgdexCard; setHonored: boolean } | null> {
  const clean = name.replace(/"/g, "");
  const params = new URLSearchParams({
    name: clean,
    "pagination:itemsPerPage": String(NAME_LOOKUP_LIMIT),
  });
  const briefs = await getJson<Array<{ id: string; name: string }>>(
    `${BASE_URL}/cards?${params}`,
    86400,
  );
  // Briefs carry names — filter before paying for hydration.
  const exact = briefs.filter(
    (b) => b.name.toLowerCase() === clean.toLowerCase(),
  );
  if (exact.length === 0) return null;
  const fulls = await withSetCodes(await hydrate(exact.map((b) => b.id)));
  if (setCode) {
    const inSet = fulls.find(
      (c) =>
        c.set?.abbreviation?.official?.toUpperCase() === setCode.toUpperCase(),
    );
    if (inSet) return { card: inSet, setHonored: true };
  }
  return { card: fulls[0], setHonored: false };
}
