import { searchCards as searchMtg } from "@/lib/api/scryfall";
import { searchCards as searchPokemon } from "@/lib/api/pokemontcg";
import { buildSuggestQuery } from "@/lib/suggestions";
import { rateLimit, clientIp } from "@/lib/api/rate-limit";

export async function GET(request: Request) {
  if (!rateLimit(clientIp(request))) {
    return Response.json({ error: "Too many requests — slow down." }, { status: 429 });
  }
  const { searchParams } = new URL(request.url);
  const q =
    searchParams.get("mode") === "suggest"
      ? buildSuggestQuery(
          (searchParams.get("kw") ?? "").split(",").filter(Boolean),
        )
      : searchParams.get("q") ?? "";
  const game =
    searchParams.get("mode") === "suggest" || searchParams.get("game") !== "pokemon"
      ? "mtg"
      : "pokemon";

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
