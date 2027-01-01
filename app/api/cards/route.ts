import { searchCards as searchMtg } from "@/lib/api/scryfall";
import { searchCards as searchPokemon } from "@/lib/api/tcgdex";
import { buildSuggestQuery } from "@/lib/suggestions";
import { MTG_FORMATS } from "@/lib/validation";
import { aj } from "@/lib/arcjet";
import { slidingWindow } from "@arcjet/next";

// 30 req/10s per IP — same policy as the old in-memory limiter (3/s sustained,
// well under Scryfall's ~10/s), now enforced at the edge across instances.
const protect = aj.withRule(slidingWindow({ mode: "LIVE", interval: 10, max: 30 }));

export async function GET(request: Request) {
  const decision = await protect.protect(request);
  if (decision.isDenied()) {
    return Response.json(
      { error: "Too many requests — slow down." },
      { status: decision.reason.isRateLimit() ? 429 : 403 },
    );
  }
  if (decision.isErrored()) console.error("Arcjet:", decision.reason.message);
  const { searchParams } = new URL(request.url);
  // "Legal only" filters at the source: a client-side filter would only see
  // Scryfall's first page. Whitelisted, so it can't inject search syntax.
  const legal = MTG_FORMATS.find((f) => f === searchParams.get("legal"));
  let q =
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
  if (game === "mtg" && legal) q = `(${q}) legal:${legal}`;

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
