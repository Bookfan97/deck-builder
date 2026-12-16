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
  [key: string]: unknown;
}

interface ScryfallSearchResponse {
  data: ScryfallCard[];
  has_more: boolean;
}

export async function searchCards(query: string): Promise<ScryfallCard[]> {
  if (!query.trim()) return [];
  const res = await fetch(
    `${BASE_URL}/cards/search?q=${encodeURIComponent(query)}`,
    { headers: HEADERS, next: { revalidate: 3600 } },
  );
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`Scryfall search failed: ${res.status}`);
  const body = (await res.json()) as ScryfallSearchResponse;
  return body.data;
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
): Promise<{ card: ScryfallCard; approximate: boolean; setHonored: boolean } | null> {
  const tryFetch = async (url: string) => {
    const res = await fetch(url, { headers: HEADERS, next: { revalidate: 86400 } });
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
    if (withoutSet) return { card: withoutSet, approximate: false, setHonored: false };
  }

  const fuzzy = await tryFetch(
    `${BASE_URL}/cards/named?fuzzy=${encodeURIComponent(name)}`,
  );
  if (fuzzy) return { card: fuzzy, approximate: true, setHonored: false };
  return null;
}
