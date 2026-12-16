const BASE_URL = "https://api.pokemontcg.io/v2";
const HEADERS = {
  // The API 500s on default library and curl User-Agents
  "User-Agent": "deck-builder/1.0 (https://github.com/deck-builder)",
};

export interface PokemonCard {
  id: string;
  name: string;
  supertype: string;
  subtypes: string[];
  types?: string[];
  images: { small: string; large: string };
  [key: string]: unknown;
}

interface PokemonSearchResponse {
  data: PokemonCard[];
  page: number;
  pageSize: number;
  count: number;
  totalCount: number;
}

export async function searchCards(query: string): Promise<PokemonCard[]> {
  if (!query.trim()) return [];
  // The API only accepts field-scoped queries; bare terms and wildcards 500.
  const q = `name:"${query.replace(/"/g, "").trim()}"`;
  const res = await fetch(`${BASE_URL}/cards?q=${encodeURIComponent(q)}`, {
    headers: { ...HEADERS, "X-Api-Key": process.env.POKEMONTCG_API_KEY ?? "" },
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`Pokémon TCG search failed: ${res.status}`);
  const body = (await res.json()) as PokemonSearchResponse;
  return body.data;
}

export async function getCard(id: string): Promise<PokemonCard | null> {
  const res = await fetch(`${BASE_URL}/cards/${id}`, {
    headers: { ...HEADERS, "X-Api-Key": process.env.POKEMONTCG_API_KEY ?? "" },
    next: { revalidate: 86400 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Pokémon TCG card fetch failed: ${res.status}`);
  const body = (await res.json()) as { data: PokemonCard };
  return body.data;
}

interface PokemonCardWithSet extends PokemonCard {
  set?: { ptcgoCode?: string };
}

/**
 * Deck-import lookup: exact name match, preferring the PTCGL set code
 * (PAL, SVI…) via the API set's ptcgoCode. Null when nothing matches.
 */
export async function findByName(
  name: string,
  setCode?: string,
): Promise<{ card: PokemonCard; setHonored: boolean } | null> {
  const q = `name:"${name.replace(/"/g, "")}"`;
  const res = await fetch(`${BASE_URL}/cards?q=${encodeURIComponent(q)}`, {
    headers: { ...HEADERS, "X-Api-Key": process.env.POKEMONTCG_API_KEY ?? "" },
    next: { revalidate: 86400 },
  });
  if (!res.ok) throw new Error(`Pokémon TCG lookup failed: ${res.status}`);
  const body = (await res.json()) as { data: PokemonCardWithSet[] };
  const exact = body.data.filter(
    (c) => c.name.toLowerCase() === name.toLowerCase(),
  );
  if (exact.length === 0) return null;
  if (setCode) {
    const inSet = exact.find(
      (c) => c.set?.ptcgoCode?.toUpperCase() === setCode.toUpperCase(),
    );
    if (inSet) return { card: inSet, setHonored: true };
  }
  return { card: exact[0], setHonored: false };
}
