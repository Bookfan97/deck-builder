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
