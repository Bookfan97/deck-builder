import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { searchCards as searchMtg } from "@/lib/api/scryfall";
import { searchCards as searchPokemon } from "@/lib/api/pokemontcg";

type SearchParams = Promise<{ q?: string; game?: string }>;

export const metadata: Metadata = {
  title: "Card Catalog — Deck Builder",
  description:
    "Search Magic: The Gathering and Pokémon cards — prices, card details, and instant deck validation.",
};

// Search results are fully request-bound: the query decides the whole render,
// so there is no useful static shell to ship.
export const instant = false;

interface SearchResult {
  id: string;
  name: string;
  subtitle: string;
  image?: string;
}

export default async function CardsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const game = params.game === "pokemon" ? "pokemon" : "mtg";

  let results: SearchResult[] = [];
  let error: string | null = null;

  if (q) {
    try {
      results =
        game === "mtg"
          ? (await searchMtg(q)).map((c) => ({
              id: c.id,
              name: c.name,
              subtitle: c.type_line,
              image: c.image_uris?.small,
            }))
          : (await searchPokemon(q)).map((c) => ({
              id: c.id,
              name: c.name,
              subtitle: [c.supertype, ...c.subtypes].join(" — "),
              image: c.images.small,
            }));
    } catch {
      error = "Card search failed — the data service may be unavailable. Try again shortly.";
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Card Catalog</h1>

      <form action="/cards" method="get" className="mb-8 flex flex-wrap gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search cards…"
          aria-label="Search cards"
          className="flex-1 min-w-48 rounded-md border px-3 py-2 text-base sm:text-sm"
        />
        <select
          name="game"
          defaultValue={game}
          aria-label="Game"
          className="rounded-md border px-2 py-2 text-sm"
        >
          <option value="mtg">Magic: The Gathering</option>
          <option value="pokemon">Pokémon</option>
        </select>
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Search
        </button>
      </form>

      {error && <p className="text-destructive text-sm">{error}</p>}

      {!q && !error && (
        <p className="text-muted-foreground text-sm">
          Search for a card by name to get started.
        </p>
      )}

      {q && !error && results.length === 0 && (
        <p className="text-muted-foreground text-sm">
          No cards found for “{q}”.
        </p>
      )}

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {results.map((card, i) => (
          <li key={card.id}>
            <Link
              href={`/cards/${game}/${card.id}`}
              className="block rounded-lg border p-2 hover:bg-muted"
            >
              {card.image ? (
                <div className="relative aspect-[5/7] w-full overflow-hidden rounded">
                  <Image
                    src={card.image}
                    alt={card.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-contain"
                    // First row is above the fold — Next flags it as LCP
                    loading={i < 4 ? "eager" : "lazy"}
                  />
                </div>
              ) : (
                <div className="flex aspect-[5/7] w-full items-center justify-center rounded bg-muted text-xs text-muted-foreground">
                  No image
                </div>
              )}
              <p className="mt-2 truncate text-sm font-medium" title={card.name}>
                {card.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {card.subtitle}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
