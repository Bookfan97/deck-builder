import { buttonVariants } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui/feedback";
import { DeckCover } from "@/components/deck-cover";
import { fieldClass } from "@/components/ui/field";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { getAuthorUsernames } from "@/lib/author-names";
import {
  DIRECTORY_PAGE_SIZE,
  countPublishedDecks,
  listPublishedDecks,
  type StoredCard,
} from "@/lib/decks";
import { jsonLdHtml } from "@/lib/json-ld";
import {
  getDeckPrices,
  summarizeDeckPrices,
  formatPricesAsOf,
} from "@/lib/pricing";

export const instant = false;

export const metadata: Metadata = {
  title: "Community decks — Decklint",
  description:
    "Decks published by players: Standard legal Magic and Pokémon lists you can open a copy of in the builder.",
};

type SearchParams = Promise<{
  game?: string;
  format?: string;
  page?: string;
  q?: string;
}>;

const BADGE =
  "rounded border px-1.5 py-0.5 font-mono text-xs text-muted-foreground";

// One URL builder for every directory link — filters, page and q always
// compose (NDA-392: the q clause had to be added twice before this).
function communityHref(opts: {
  game: string | undefined;
  format: string | undefined;
  q?: string;
  page?: number;
}): string {
  const params = new URLSearchParams();
  if (opts.game && opts.game !== "all") params.set("game", opts.game);
  if (opts.format && opts.format !== "all") params.set("format", opts.format);
  if (opts.q) params.set("q", opts.q);
  if (opts.page && opts.page > 1) params.set("page", String(opts.page));
  const qs = params.toString();
  return `/decks/community${qs ? `?${qs}` : ""}`;
}

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const game = sp.game === "mtg" || sp.game === "pokemon" ? sp.game : undefined;
  const format = sp.format === "standard" ? sp.format : undefined;
  const q = sp.q?.trim() || undefined;
  const requestedPage = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  let decks = await listPublishedDecks({ game, format, page: requestedPage, q });
  // Out of range page falls back to the first page (ADR 0002 AC-2). Capture
  // the fallback BEFORE reassigning decks, or the counter below keeps the
  // phantom requested page (found by NDA-391 verify: "Page 2 of 1").
  const fellBack = decks.length === 0 && requestedPage > 1;
  if (fellBack) {
    decks = await listPublishedDecks({ game, format, page: 1, q });
  }
  const totalPublished = await countPublishedDecks({});
  const filteredTotal = await countPublishedDecks({ game, format, q });
  // Pagination reports the page actually shown.
  const effectivePage = fellBack ? 1 : requestedPage;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTotal / DIRECTORY_PAGE_SIZE),
  );
  const hasPrev = effectivePage > 1;
  const hasNext = effectivePage < totalPages;
  const pageHref = (n: number) => communityHref({ game, format, q, page: n });

  // Price the page: one batched lookup per game over every card id shown,
  // then a per-deck estimate with the ADR 0001 partial rules.
  const idsFor = (g: "mtg" | "pokemon") => [
    ...new Set(
      decks.filter((d) => d.game === g).flatMap((d) => d.cards.map((c) => c.id)),
    ),
  ];
  const mtgIds = idsFor("mtg");
  const pokemonIds = idsFor("pokemon");
  const [authors, mtgPrices, pokemonPrices] = await Promise.all([
    getAuthorUsernames(decks.map((d) => d.ownerId)),
    mtgIds.length ? getDeckPrices("mtg", mtgIds) : Promise.resolve(null),
    pokemonIds.length
      ? getDeckPrices("pokemon", pokemonIds)
      : Promise.resolve(null),
  ]);
  const priceByDeck = new Map<string, string>();
  const fetchedAts: string[] = [];
  for (const deck of decks) {
    const source = deck.game === "mtg" ? mtgPrices : pokemonPrices;
    if (!source) continue;
    fetchedAts.push(source.fetchedAt);
    const summary = summarizeDeckPrices(
      deck.cards.map((c) => ({
        price: source.prices.get(c.id) ?? null,
        count: c.count,
      })),
    );
    priceByDeck.set(deck.id, summary.text);
  }
  const asOf = fetchedAts.length > 0 ? formatPricesAsOf(fetchedAts.sort()[0]) : null;

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Community decks",
    itemListElement: decks.map((d, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: d.name,
      url: `/decks/new?copy=${d.id}`,
    })),
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Community decks</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Published by players. Every deck passes Standard validation before
          it is posted. Open a copy and make it yours.
        </p>
        {asOf && (
          <p className="mt-1 text-xs text-muted-foreground">{asOf}</p>
        )}
      </header>

      {totalPublished === 0 ? (
        <div className="rounded-lg border p-6">
          <EmptyState message="No community decks yet — build one and publish it from its deck page." />
          <Button asChild size="lg" className="mt-4">
            <Link href="/decks/new">Build a deck</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <span className="flex gap-2" role="group" aria-label="Filter by game">
              {[
                { v: "all", l: "All games" },
                { v: "mtg", l: "Magic" },
                { v: "pokemon", l: "Pokémon" },
              ].map((o) => (
                <Link
                  key={o.v}
                  href={communityHref({
                    game: o.v,
                    format,
                    q,
                  })}
                  aria-current={(game ?? "all") === o.v ? "true" : undefined}
                  className={
                    (game ?? "all") === o.v
                      ? "font-medium text-foreground underline underline-offset-4"
                      : "text-muted-foreground hover:text-foreground"
                  }
                >
                  {o.l}
                </Link>
              ))}
            </span>
            <span className="flex gap-2" role="group" aria-label="Filter by format">
              {[
                { v: "all", l: "All formats" },
                { v: "standard", l: "Standard" },
              ].map((o) => (
                <Link
                  key={o.v}
                  href={communityHref({
                    game,
                    format: o.v,
                    q,
                  })}
                  aria-current={(format ?? "all") === o.v ? "true" : undefined}
                  className={
                    (format ?? "all") === o.v
                      ? "font-medium text-foreground underline underline-offset-4"
                      : "text-muted-foreground hover:text-foreground"
                  }
                >
                  {o.l}
                </Link>
              ))}
            </span>
            <form
              action="/decks/community"
              method="get"
              className="flex items-center gap-1"
            >
              {game && <input type="hidden" name="game" value={game} />}
              {format && <input type="hidden" name="format" value={format} />}
              <label htmlFor="community-q" className="sr-only">
                Search deck names
              </label>
              <input
                id="community-q"
                type="search"
                name="q"
                defaultValue={q ?? ""}
                placeholder="Search names…"
                className={cn(fieldClass, "h-8")}
              />
              <button
                type="submit"
                className={buttonVariants({ variant: "outline" })}
              >
                Search
              </button>
            </form>
          </div>

          {decks.length === 0 ? (
            <EmptyState message="No decks match these filters." />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {decks.map((deck) => (
                <CommunityCard
                  key={deck.id}
                  deck={deck}
                  price={priceByDeck.get(deck.id)}
                  author={deck.ownerId ? authors.get(deck.ownerId) : undefined}
                />
              ))}
            </div>
          )}
          {(hasPrev || hasNext || totalPages > 1) && (
            <nav
              className="mt-6 flex items-center justify-between text-sm"
              aria-label="Community pages"
            >
              {hasPrev ? (
                <Link
                  href={pageHref(effectivePage - 1)}
                  className="underline underline-offset-4"
                >
                  Previous
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
              <span className="tabular-nums text-muted-foreground">
                Page {effectivePage} of {totalPages} · {filteredTotal} deck
                {filteredTotal === 1 ? "" : "s"}
              </span>
              {hasNext ? (
                <Link
                  href={pageHref(effectivePage + 1)}
                  className="underline underline-offset-4"
                >
                  Next
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
            </nav>
          )}
        </>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(itemListJsonLd) }}
      />
    </div>
  );
}

function CommunityCard({
  deck,
  price,
  author,
}: {
  deck: {
    id: string;
    name: string;
    game: "mtg" | "pokemon";
    format: string;
    cardCount: number;
    publishedAt: Date;
    cards: StoredCard[];
  };
  price?: string;
  author?: string;
}) {
  const gameLabel = deck.game === "mtg" ? "Magic" : "Pokémon";
  const unavailable = price === "Price unavailable";
  return (
    <article className="flex flex-col rounded-lg border bg-card p-4">
      <DeckCover cards={deck.cards} />
      <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-3">
        <h2 className="text-base font-semibold">{deck.name}</h2>
        {price && (
          <span
            className={`font-mono text-sm tabular-nums ${
              unavailable ? "text-muted-foreground" : ""
            }`}
          >
            {price}
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className={BADGE}>{gameLabel}</span>
        <span className={BADGE}>
          {deck.format.charAt(0).toUpperCase() + deck.format.slice(1)}
        </span>
        <span className={`${BADGE} tabular-nums`}>{deck.cardCount} cards</span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Published{" "}
        <time dateTime={deck.publishedAt.toISOString()}>
          {deck.publishedAt.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
          })}
        </time>
        {author && <> by {author}</>}
      </p>
      <Button asChild className="mt-4">
        <Link href={`/decks/new?copy=${encodeURIComponent(deck.id)}`}>
          Open a copy in the builder
        </Link>
      </Button>
    </article>
  );
}
