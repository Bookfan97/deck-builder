const BASE_URL = "https://api.scryfall.com";
const HEADERS = {
  Accept: "application/json",
  // Scryfall rejects default library User-Agents
  "User-Agent": "deck-builder/1.0 (https://github.com/deck-builder)",
};

export interface ScryfallCard {
  id: string;
  name: string;
  mana_cost?: string;
  type_line: string;
  image_uris?: { small: string; normal: string };
  /** Per-printing, per-format legality map (NDA-394 badges). */
  legalities?: Record<string, string>;
  /** Printing's set code (per-printing legality detail). */
  set?: string;
  [key: string]: unknown;
}

interface ScryfallSearchResponse {
  data: ScryfallCard[];
  has_more: boolean;
  total_cards?: number;
}

/** Scryfall's own page size — UI pagination maps 1:1 onto their pages. */
export const SCRYFALL_PAGE_SIZE = 175;

export async function searchCards(query: string): Promise<ScryfallCard[]> {
  // Thin wrapper over the paged client (NDA-393): same fetch, same status
  // handling — callers that don't page just take the cards.
  return (await searchCardsPaged(query)).cards;
}

/**
 * Paged search with the true result total (NDA-393): counts and page
 * navigation need total_cards, which the array-returning searchCards drops.
 * Scryfall answers 404 for out-of-range pages — same as "no matches".
 */
export async function searchCardsPaged(
  query: string,
  page = 1,
): Promise<{ cards: ScryfallCard[]; total: number }> {
  if (!query.trim()) return { cards: [], total: 0 };
  const res = await fetch(
    `${BASE_URL}/cards/search?q=${encodeURIComponent(query)}&page=${page}`,
    { headers: HEADERS, next: { revalidate: 3600 } },
  );
  // 404 = no matches; 422 = page past the end when someone hand-edits the
  // URL (verify found this — unreachable through the UI's Next link).
  if (res.status === 404 || res.status === 422) return { cards: [], total: 0 };
  if (!res.ok) throw new Error(`Scryfall search failed: ${res.status}`);
  const body = (await res.json()) as ScryfallSearchResponse;
  return { cards: body.data, total: body.total_cards ?? body.data.length };
}

export async function getCard(id: string): Promise<ScryfallCard | null> {
  const res = await fetch(`${BASE_URL}/cards/${id}`, {
    headers: HEADERS,
    next: { revalidate: 86400 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Scryfall card fetch failed: ${res.status}`);
  return (await res.json()) as ScryfallCard;
}

/**
 * Exact-name lookup for deck import. Honors a set code and collector number
 * when given; falls back to fuzzy matching so pasted nicknames still land.
 * Returns null when nothing matches, and `approximate` when the fuzzy
 * fallback was used (the caller should surface that for review).
 */
export async function getNamed(
  name: string,
  opts?: { set?: string; collector?: string },
): Promise<{
  card: ScryfallCard;
  approximate: boolean;
  setHonored: boolean;
} | null> {
  const tryFetch = async (url: string) => {
    const res = await fetch(url, {
      headers: HEADERS,
      next: { revalidate: 86400 },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Scryfall named lookup failed: ${res.status}`);
    return (await res.json()) as ScryfallCard;
  };

  const set = opts?.set?.toLowerCase();
  if (set && opts?.collector) {
    const direct = await tryFetch(
      `${BASE_URL}/cards/${encodeURIComponent(set)}/${encodeURIComponent(opts.collector)}`,
    );
    if (direct) return { card: direct, approximate: false, setHonored: true };
  }

  const exactUrl =
    `${BASE_URL}/cards/named?exact=${encodeURIComponent(name)}` +
    (set ? `&set=${encodeURIComponent(set)}` : "");
  const exact = await tryFetch(exactUrl);
  if (exact) return { card: exact, approximate: false, setHonored: !!set };

  // Set/collector didn't exist — retry without it before giving up.
  if (set) {
    const withoutSet = await tryFetch(
      `${BASE_URL}/cards/named?exact=${encodeURIComponent(name)}`,
    );
    if (withoutSet)
      return { card: withoutSet, approximate: false, setHonored: false };
  }

  const fuzzy = await tryFetch(
    `${BASE_URL}/cards/named?fuzzy=${encodeURIComponent(name)}`,
  );
  if (fuzzy) return { card: fuzzy, approximate: true, setHonored: false };
  return null;
}

/**
 * Batch USD price lookup via Scryfall's POST /collections (≤100 ids per
 * call). Throws on any upstream failure (the pricing layer decides how to
 * degrade); ids absent from the response map to null.
 */
export async function getPrices(
  ids: string[],
): Promise<Record<string, number | null>> {
  const unique = [...new Set(ids)];
  const prices: Record<string, number | null> = {};
  for (const id of unique) prices[id] = null;

  for (let i = 0; i < unique.length; i += 100) {
    const chunk = unique.slice(i, i + 100);
    const res = await fetch(`${BASE_URL}/cards/collection`, {
      method: "POST",
      headers: { ...HEADERS, "Content-Type": "application/json" },
      body: JSON.stringify({ identifiers: chunk.map((id) => ({ id })) }),
    });
    if (!res.ok) throw new Error(`Scryfall collection failed: ${res.status}`);
    const body = (await res.json()) as {
      data?: Array<{ id: string; prices?: { usd?: string | null } }>;
    };
    for (const card of body.data ?? []) {
      const usd = card.prices?.usd;
      prices[card.id] = usd != null ? Number(usd) : null;
    }
  }
  return prices;
}
