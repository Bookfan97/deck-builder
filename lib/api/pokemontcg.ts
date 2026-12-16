const BASE_URL = "https://api.pokemontcg.io/v2";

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
  const res = await fetch(
    `${BASE_URL}/cards?q=name:${encodeURIComponent(query)}`,
    {
      headers: { "X-Api-Key": process.env.POKEMONTCG_API_KEY ?? "" },
      next: { revalidate: 3600 },
    },
  );
  if (!res.ok) throw new Error(`Pokémon TCG search failed: ${res.status}`);
  const body = (await res.json()) as PokemonSearchResponse;
  return body.data;
}

export async function getCard(id: string): Promise<PokemonCard | null> {
  const res = await fetch(`${BASE_URL}/cards/${id}`, {
    headers: { "X-Api-Key": process.env.POKEMONTCG_API_KEY ?? "" },
    next: { revalidate: 86400 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Pokémon TCG card fetch failed: ${res.status}`);
  const body = (await res.json()) as { data: PokemonCard };
  return body.data;
}
