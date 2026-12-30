import { getNamed } from "@/lib/api/scryfall";
import { findByName } from "@/lib/api/tcgdex";
import type { Game } from "@/lib/cards/normalize";
import { aj } from "@/lib/arcjet";
import { slidingWindow } from "@arcjet/next";

// Same 30 req/10s per IP budget as /api/cards (both burn upstream quota).
const protect = aj.withRule(slidingWindow({ mode: "LIVE", interval: 10, max: 30 }));

interface ResolveRequest {
  game: Game;
  cards: Array<{ name: string; set?: string; collectorNumber?: string }>;
}

interface ResolvedItem {
  i: number;
  card: Record<string, unknown>;
  note?: string;
}
interface UnmatchedItem {
  i: number;
  reason: string;
}

const MAX_CARDS = 200;
const CONCURRENCY = 5;

function fail(message: string): Response {
  return Response.json({ error: message }, { status: 400 });
}

// Trust boundary: everything here comes from the client.
function validate(body: unknown): ResolveRequest | null {
  if (typeof body !== "object" || body === null) return null;
  const { game, cards } = body as Record<string, unknown>;
  if (game !== "mtg" && game !== "pokemon") return null;
  if (!Array.isArray(cards) || cards.length === 0 || cards.length > MAX_CARDS) {
    return null;
  }
  for (const c of cards) {
    if (typeof c !== "object" || c === null) return null;
    const card = c as Record<string, unknown>;
    if (typeof card.name !== "string" || !card.name.trim() || card.name.length > 200) {
      return null;
    }
    if (card.set !== undefined && (typeof card.set !== "string" || card.set.length > 10)) {
      return null;
    }
    if (
      card.collectorNumber !== undefined &&
      (typeof card.collectorNumber !== "string" || card.collectorNumber.length > 20)
    ) {
      return null;
    }
  }
  return { game, cards: cards as ResolveRequest["cards"] };
}

async function resolveOne(
  game: Game,
  card: ResolveRequest["cards"][number],
): Promise<ResolvedItem | UnmatchedItem> {
  if (game === "mtg") {
    const result = await getNamed(card.name, {
      set: card.set,
      collector: card.collectorNumber,
    });
    if (!result) return { i: -1, reason: `No match for "${card.name}"` };
    const notes: string[] = [];
    if (result.approximate) notes.push("matched approximately — verify the name");
    const resolvedName = (result.card as { name?: string }).name;
    if (resolvedName && resolvedName.toLowerCase() !== card.name.trim().toLowerCase()) {
      // Set/collector lookups bypass name search — the line's name may not match.
      const where = [card.set, card.collectorNumber].filter(Boolean).join(" ");
      notes.push(`${where ? `${where} is` : "resolved to"} ${resolvedName}, not "${card.name}"`);
    }
    if (card.set && !result.setHonored) {
      notes.push(`set ${card.set.toUpperCase()} not found — used the default printing`);
    }
    return {
      i: -1,
      card: result.card as unknown as Record<string, unknown>,
      note: notes.length > 0 ? notes.join("; ") : undefined,
    };
  }
  try {
    const result = await findByName(card.name, card.set);
    if (!result) return { i: -1, reason: `No match for "${card.name}"` };
    return {
      i: -1,
      card: result.card as unknown as Record<string, unknown>,
      note:
        card.set && !result.setHonored
          ? `set ${card.set.toUpperCase()} not found — used another printing`
          : undefined,
    };
  } catch {
    // The Pokémon API has outages; fail this line, not the whole import.
    return { i: -1, reason: `Lookup failed for "${card.name}" — API unavailable` };
  }
}

export async function POST(request: Request) {
  const decision = await protect.protect(request);
  if (decision.isDenied()) {
    return Response.json(
      { error: "Too many requests — slow down." },
      { status: decision.reason.isRateLimit() ? 429 : 403 },
    );
  }
  if (decision.isErrored()) console.error("Arcjet:", decision.reason.message);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid JSON body.");
  }
  const validated = validate(body);
  if (!validated) return fail("Invalid resolve payload.");

  const resolved: ResolvedItem[] = [];
  const unmatched: UnmatchedItem[] = [];

  for (let start = 0; start < validated.cards.length; start += CONCURRENCY) {
    const chunk = validated.cards.slice(start, start + CONCURRENCY);
    const results = await Promise.all(
      chunk.map((card) => resolveOne(validated.game, card)),
    );
    results.forEach((result, offset) => {
      const i = start + offset;
      if ("card" in result) resolved.push({ ...result, i });
      else unmatched.push({ ...result, i });
    });
  }

  return Response.json({ resolved, unmatched });
}
