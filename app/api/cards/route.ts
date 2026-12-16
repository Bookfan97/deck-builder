import { searchCards as searchMtg } from "@/lib/api/scryfall";
import { searchCards as searchPokemon } from "@/lib/api/pokemontcg";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const game = searchParams.get("game") === "pokemon" ? "pokemon" : "mtg";

  if (!q.trim()) return Response.json({ cards: [] });

  try {
    const cards = game === "mtg" ? await searchMtg(q) : await searchPokemon(q);
    return Response.json({ cards });
  } catch {
    return Response.json(
      { error: "Card search failed — the data service may be unavailable." },
      { status: 502 },
    );
  }
}
