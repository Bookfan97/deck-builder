import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { FilterPersistence } from "@/components/filter-persistence";
import { LegalityFlag } from "@/components/legality-flag";
import { cardFormatIssue, type ValidationIssue } from "@/lib/validation";
import {
  POKEMON_PAGE_SIZE,
  searchCardsPaged as searchPokemonPaged,
} from "@/lib/api/tcgdex";
import { SCRYFALL_PAGE_SIZE, searchCardsPaged } from "@/lib/api/scryfall";
import {
  buildScryfallQuery,
  hasAnyFacet,
  parseMtgFacets,
} from "@/lib/api/scryfall-query";
import {
  buildTcgdexQuery,
  hasAnyPokemonFacet,
  parsePokemonFacets,
} from "@/lib/api/tcgdex-query";
import { toResult } from "@/lib/cards/normalize";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export const metadata: Metadata = {
  title: "Card Catalog — Decklint",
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
  /** Pre-add legality reason vs the site's default format (NDA-398). */
  flag: ValidationIssue | null;
}

interface CardsParams {
  q: string;
  game: string;
  type?: string;
  not?: string;
  ci?: string;
  set?: string;
  rarity?: string;
  usdMin?: string;
  usdMax?: string;
  hpMin?: string;
  hpMax?: string;
  page?: number;
}

// Every catalog link composes the same way (NDA-393): filters + term + page.
// Facet keys are catalogued in lib/facet-keys.ts — add new facets there
// first so filter persistence (hasFacetKeys) never silently misses them.
function cardsHref(p: CardsParams): string {
  const params = new URLSearchParams();
  if (p.q) params.set("q", p.q);
  if (p.game) params.set("game", p.game);
  if (p.type) params.set("type", p.type);
  if (p.not) params.set("not", p.not);
  if (p.ci) params.set("ci", p.ci);
  if (p.set) params.set("set", p.set);
  if (p.rarity) params.set("rarity", p.rarity);
  if (p.usdMin) params.set("usdMin", p.usdMin);
  if (p.usdMax) params.set("usdMax", p.usdMax);
  if (p.hpMin) params.set("hpMin", p.hpMin);
  if (p.hpMax) params.set("hpMax", p.hpMax);
  if (p.page && p.page > 1) params.set("page", String(p.page));
  const qs = params.toString();
  return `/cards${qs ? `?${qs}` : ""}`;
}

const TYPE_OPTIONS = [
  ["", "Any type"],
  ["creature", "Creature"],
  ["instant", "Instant"],
  ["sorcery", "Sorcery"],
  ["artifact", "Artifact"],
  ["enchantment", "Enchantment"],
  ["land", "Land"],
  ["planeswalker", "Planeswalker"],
  ["battle", "Battle"],
  ["token", "Token"],
] as const;

const CI_OPTIONS = [
  ["", "Any identity"],
  ["w", "White"],
  ["u", "Blue"],
  ["b", "Black"],
  ["r", "Red"],
  ["g", "Green"],
  ["multi", "Multicolor (2+)"],
] as const;

const RARITY_OPTIONS = [
  ["", "Any rarity"],
  ["common", "Common"],
  ["uncommon", "Uncommon"],
  ["rare", "Rare"],
  ["mythic", "Mythic"],
] as const;

// Verified live against TCGdex with negative controls (unknown values yield
// zero results): these six rarity strings all match.
const POKEMON_RARITY_OPTIONS = [
  ["", "Any rarity"],
  ["Common", "Common"],
  ["Uncommon", "Uncommon"],
  ["Rare", "Rare"],
  ["Rare Holo", "Rare Holo"],
  ["Amazing Rare", "Amazing Rare"],
  ["Promo", "Promo"],
] as const;

/** Catalog has no deck: flag vs Standard — the site's default and the format
 *  the publish gate validates (NDA-398). One shape for both games. */
function standardFlag(
  raw: Parameters<typeof cardFormatIssue>[1],
): ValidationIssue | null {
  const game = "legalities" in raw ? "mtg" : "pokemon";
  return cardFormatIssue(game, raw, "standard");
}

export default async function CardsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const game = params.game === "pokemon" ? "pokemon" : "mtg";
  const facets = game === "mtg" ? parseMtgFacets(params) : { page: 1 };
  const pf = game === "pokemon" ? parsePokemonFacets(params) : null;
  const anyFacet =
    game === "mtg"
      ? hasAnyFacet(facets)
      : pf !== null && hasAnyPokemonFacet(pf);
  // Facets alone search too — a filtered browse needs no typed term.
  const shouldSearch = Boolean(q) || anyFacet;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Card Catalog</h1>

      <form
        action="/cards"
        method="get"
        // Remount on every URL change: React never re-applies defaultValue
        // to uncontrolled inputs after client-side navigation, so restored/
        // applied filter values would otherwise show stale selects (found by
        // NDA-397 E2E). Order-sensitive stringify is harmless here — params
        // come from one parse site.
        key={JSON.stringify(params)}
        className="mb-4 flex flex-wrap gap-2"
      >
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
          className="flex-1 rounded-md border px-2 py-2 text-base sm:flex-none sm:text-sm"
        >
          <option value="mtg">Magic: The Gathering</option>
          <option value="pokemon">Pokémon</option>
        </select>
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/80"
        >
          Search
        </button>

        {game === "mtg" && (
          <fieldset className="grid w-full min-w-0 grid-cols-2 items-end gap-3 rounded-lg border p-3 sm:grid-cols-3 lg:grid-cols-5">
            <legend className="sr-only">Filters</legend>
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
              <label htmlFor="f-type" className="text-sm">
                Type
              </label>
              <label className="flex items-center gap-1 text-sm">
                <input
                  type="checkbox"
                  name="not"
                  value="1"
                  defaultChecked={facets.typeExclude}
                  aria-label="Exclude type"
                />
                Exclude
              </label>
              </div>
              <select
                id="f-type"
                name="type"
                defaultValue={facets.type ?? ""}
                className="h-9 w-full min-w-0 rounded-md border px-2 text-base sm:text-sm"
              >
                {TYPE_OPTIONS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <label htmlFor="f-ci" className="text-sm">
                Color identity
              </label>
              <select
                id="f-ci"
                name="ci"
                defaultValue={facets.ci ?? ""}
                className="h-9 w-full min-w-0 rounded-md border px-2 text-base sm:text-sm"
              >
                {CI_OPTIONS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <label htmlFor="f-set" className="text-sm">
                Set
              </label>
              <input
                id="f-set"
                type="text"
                name="set"
                defaultValue={facets.set ?? ""}
                placeholder="code, e.g. khm"
                aria-label="Set code"
                className="h-9 w-full min-w-0 rounded-md border px-2 text-base sm:text-sm"
              />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <label htmlFor="f-rarity" className="text-sm">
                Rarity
              </label>
              <select
                id="f-rarity"
                name="rarity"
                defaultValue={facets.rarity ?? ""}
                className="h-9 w-full min-w-0 rounded-md border px-2 text-base sm:text-sm"
              >
                {RARITY_OPTIONS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <label htmlFor="f-usd-min" className="text-sm">
                USD
              </label>
              <div className="flex items-center gap-1">
              <input
                id="f-usd-min"
                type="number"
                name="usdMin"
                min={0}
                step={0.01}
                defaultValue={facets.usdMin ?? ""}
                placeholder="min"
                aria-label="Minimum price USD"
                className="h-9 w-full min-w-0 rounded-md border px-2 text-base sm:text-sm"
              />
              <span
                aria-hidden="true"
                className="text-sm text-muted-foreground"
              >
                –
              </span>
              <input
                id="f-usd-max"
                type="number"
                name="usdMax"
                min={0}
                step={0.01}
                defaultValue={facets.usdMax ?? ""}
                placeholder="max"
                aria-label="Maximum price USD"
                className="h-9 w-full min-w-0 rounded-md border px-2 text-base sm:text-sm"
              />
              </div>
            </div>
          </fieldset>
        )}

        {game === "pokemon" && (
          <fieldset className="grid w-full min-w-0 grid-cols-2 items-end gap-3 rounded-lg border p-3 sm:grid-cols-3 lg:grid-cols-5">
            {/* Price omitted on purpose — see lib/api/tcgdex-query.ts. */}
            <legend className="sr-only">Filters</legend>
            <div className="flex min-w-0 flex-col gap-1">
              <label htmlFor="f-set" className="text-sm">
                Set
              </label>
              <input
                id="f-set"
                type="text"
                name="set"
                defaultValue={pf?.set ?? ""}
                placeholder="id, e.g. sv06"
                aria-label="Set code"
                className="h-9 w-full min-w-0 rounded-md border px-2 text-base sm:text-sm"
              />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <label htmlFor="f-rarity" className="text-sm">
                Rarity
              </label>
              <select
                id="f-rarity"
                name="rarity"
                defaultValue={pf?.rarity ?? ""}
                className="h-9 w-full min-w-0 rounded-md border px-2 text-base sm:text-sm"
              >
                {POKEMON_RARITY_OPTIONS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <label htmlFor="f-hp-min" className="text-sm">
                HP
              </label>
              <div className="flex items-center gap-1">
              <input
                id="f-hp-min"
                type="number"
                name="hpMin"
                min={0}
                defaultValue={pf?.hpMin ?? ""}
                placeholder="min"
                aria-label="Minimum HP"
                className="h-9 w-full min-w-0 rounded-md border px-2 text-base sm:text-sm"
              />
              <span
                aria-hidden="true"
                className="text-sm text-muted-foreground"
              >
                –
              </span>
              <input
                id="f-hp-max"
                type="number"
                name="hpMax"
                min={0}
                defaultValue={pf?.hpMax ?? ""}
                placeholder="max"
                aria-label="Maximum HP"
                className="h-9 w-full min-w-0 rounded-md border px-2 text-base sm:text-sm"
              />
              </div>
            </div>
          </fieldset>
        )}
      </form>

      {anyFacet && (
        <p className="mb-4 text-sm">
          <Link
            href={cardsHref({ q, game })}
            className="underline underline-offset-4"
          >
            Clear filters
          </Link>
        </p>
      )}

      {/* Persistence + named sets (NDA-397): client-only, localStorage. */}
      <FilterPersistence />

      <p className="mb-4 text-sm">
        <Link href="/cards/syntax" className="underline underline-offset-4">
          Query syntax guide
        </Link>
      </p>

      {!shouldSearch && (
        <p className="text-muted-foreground text-sm">
          Search for a card by name — or pick a filter — to get started.
        </p>
      )}

      {/* Results stream in behind in-page Suspense (AGENTS.md's pattern for
          segments that must not put a loading boundary above notFound()-bearing
          siblings — app/cards/loading.tsx was removed for that reason). */}
      <Suspense fallback={<ResultsSkeleton />}>
        <CardResults
          q={q}
          game={game}
          facets={facets}
          pf={pf}
          anyFacet={anyFacet}
          shouldSearch={shouldSearch}
        />
      </Suspense>
    </div>
  );
}

async function CardResults({
  q,
  game,
  facets,
  pf,
  anyFacet,
  shouldSearch,
}: {
  q: string;
  game: "mtg" | "pokemon";
  facets: ReturnType<typeof parseMtgFacets>;
  pf: ReturnType<typeof parsePokemonFacets> | null;
  anyFacet: boolean;
  shouldSearch: boolean;
}) {
  await connection();

  let page = facets.page;
  let results: SearchResult[] = [];
  let error: string | null = null;
  let total = 0;

  if (shouldSearch) {
    try {
      if (game === "mtg") {
        const query = buildScryfallQuery(q, facets);
        const paged = await searchCardsPaged(query, page);
        total = paged.total;
        results = paged.cards.map((c) => ({
          id: c.id,
          name: c.name,
          subtitle: c.type_line,
          image: c.image_uris?.small,
          flag: standardFlag(c),
        }));
      } else if (pf) {
        const paged = await searchPokemonPaged(
          buildTcgdexQuery(q, pf),
          pf.page,
        );
        total = paged.total;
        page = paged.page; // effective page after the out-of-range clamp
        results = paged.cards.map((c) => {
          const nc = toResult(c, "pokemon");
          return { ...nc, flag: standardFlag(nc) };
        });
      }
    } catch (err) {
      // Never swallow silently (code-standards): context for the operator,
      // honest state for the user.
      console.error("[cards] search failed", err);
      error =
        "Card search failed — the data service may be unavailable. Try again shortly.";
    }
  }

  const pageSize = game === "mtg" ? SCRYFALL_PAGE_SIZE : POKEMON_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasPrev = page > 1;
  const hasNext = page < totalPages;
  // parseMtgFacets returns typeExclude as a boolean; cardsHref reads the
  // URL-shaped `not` param — map it across or page links drop the negation
  // (spec-review HIGH: page 2 would show the excluded cards).
  const base: CardsParams =
    game === "mtg"
      ? {
          q,
          game,
          ...facets,
          not: facets.typeExclude ? "1" : undefined,
        }
      : {
          q,
          game,
          set: pf?.set,
          rarity: pf?.rarity,
          hpMin: pf?.hpMin,
          hpMax: pf?.hpMax,
        };
  const emptyMessage = anyFacet
    ? q
      ? `No cards found for “${q}” with these filters.`
      : "No cards match these filters."
    : `No cards found for “${q}”.`;

  return (
    <>
      {error && <ErrorState message={error} />}

      {shouldSearch && !error && (
        <p className="mb-4 text-sm text-muted-foreground">
          {total} card{total === 1 ? "" : "s"}
          {totalPages > 1 ? ` · Page ${page} of ${totalPages}` : ""}
        </p>
      )}

      {shouldSearch && !error && results.length === 0 && (
        <EmptyState message={emptyMessage} />
      )}

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {results.map((card, i) => (
          <li key={card.id}>
            <Link
              href={`/cards/${game}/${card.id}`}
              className="group block rounded-xl border p-2 hover:bg-muted"
            >
              {card.image ? (
                <div className="relative aspect-[5/7] w-full overflow-hidden rounded">
                  <Image
                    src={card.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-contain"
                    // First row is above the fold — Next flags it as LCP
                    loading={i < 4 ? "eager" : "lazy"}
                  />
                </div>
              ) : (
                <div className="flex aspect-[5/7] w-full items-center justify-center rounded bg-muted text-xs text-foreground">
                  No image
                </div>
              )}
              <p
                className="mt-2 truncate text-sm font-medium"
                title={card.name}
              >
                {card.name}
              </p>
              <p
                className="truncate text-xs text-muted-foreground group-hover:text-foreground"
                title={card.subtitle}
              >
                {card.subtitle}
              </p>
              <LegalityFlag issue={card.flag} />
            </Link>
          </li>
        ))}
      </ul>

      {shouldSearch && !error && (hasPrev || hasNext) && (
        <nav
          className="mt-6 flex items-center justify-between text-sm"
          aria-label="Card pages"
        >
          {hasPrev ? (
            <Link
              href={cardsHref({ ...base, page: page - 1 })}
              className="underline underline-offset-4"
            >
              Previous
            </Link>
          ) : (
            <span aria-hidden="true" />
          )}
          {hasNext ? (
            <Link
              href={cardsHref({ ...base, page: page + 1 })}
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
  );
}

function ResultsSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="mb-4 h-4 w-40" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="aspect-[5/7] w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}
