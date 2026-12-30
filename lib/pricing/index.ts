import { cacheLife } from "next/cache";
import { getPrices as getMtgPrices } from "@/lib/api/scryfall";
import { getUsdPrices } from "@/lib/api/tcgdex";

// Deck pricing (ADR 0001): prices are runtime values only, never stored.
// The cached inner function returns a plain record (serializable under
// `use cache`); the public API returns the Map the ADR specifies.

export type PriceGame = "mtg" | "pokemon";

export interface DeckPrices {
  /** null = no price for that id (missing, not found, or source failure) */
  prices: Map<string, number | null>;
  fetchedAt: string;
}

async function emptyPriceRecord(
  ids: string[],
): Promise<{ prices: Record<string, null>; fetchedAt: string }> {
  // Cached for the same reason as mtgPriceRecord: `new Date()` is an
  // unstable value during prerender unless it lands inside a cache entry
  // (the gallery page is static and hits this path for Pokémon decks).
  "use cache";
  cacheLife({ stale: 300, revalidate: 86400, expire: 604800 });
  const prices: Record<string, null> = {};
  for (const id of new Set(ids)) prices[id] = null;
  return { prices, fetchedAt: new Date().toISOString() };
}

async function mtgPriceRecord(
  ids: string[],
): Promise<{ prices: Record<string, number | null>; fetchedAt: string }> {
  "use cache";
  // Daily sources: data may be up to 24 hours old (the deck view states it).
  cacheLife({ stale: 300, revalidate: 86400, expire: 604800 });
  const prices = await getMtgPrices(ids);
  return { prices, fetchedAt: new Date().toISOString() };
}

async function pokemonPriceRecord(
  ids: string[],
): Promise<{ prices: Record<string, number | null>; fetchedAt: string }> {
  "use cache";
  // TCGdex asks consumers to cache; this entry is the cache (ADR task 8).
  cacheLife({ stale: 300, revalidate: 86400, expire: 604800 });
  const prices = await getUsdPrices(ids);
  return { prices: Object.fromEntries(prices), fetchedAt: new Date().toISOString() };
}

/**
 * Prices for a deck's unique card ids, cached at most 24 hours.
 * Never throws: an upstream failure degrades to all null (ADR AC-8), and
 * the failure itself is not cached (it escapes the cache entry).
 */
export async function getDeckPrices(
  game: PriceGame,
  ids: string[],
): Promise<DeckPrices> {
  if (ids.length === 0) {
    const { prices, fetchedAt } = await emptyPriceRecord(ids);
    return { prices: new Map(Object.entries(prices)), fetchedAt };
  }

  // Stable cache key: same id set in any order shares one entry.
  const sorted = [...new Set(ids)].sort();
  try {
    const { prices, fetchedAt } =
      game === "mtg" ? await mtgPriceRecord(sorted) : await pokemonPriceRecord(sorted);
    return { prices: new Map(Object.entries(prices)), fetchedAt };
  } catch {
    // Source failure degrades to all-null and is not cached (AC-8).
    const { prices, fetchedAt } = await emptyPriceRecord(sorted);
    return { prices: new Map(Object.entries(prices)), fetchedAt };
  }
}

export interface DeckCardPrice {
  price: number | null;
  count: number;
}

export interface TotalSummary {
  /** The rendered total line, per ADR AC-6 */
  text: string;
  pricedCount: number;
  unpricedCount: number;
}

/**
 * Deck total under the ADR's partial rules: sum priced rows only (weighted
 * by count), annotate unpriced cards, "Price unavailable" when nothing is
 * priced. USD only.
 */
export function summarizeDeckPrices(
  entries: DeckCardPrice[],
): TotalSummary {
  const priced = entries.filter((e) => e.price != null);
  const unpricedCount = entries.length - priced.length;
  const sum = priced.reduce((s, e) => s + (e.price as number) * e.count, 0);

  if (priced.length === 0) {
    return { text: "Price unavailable", pricedCount: 0, unpricedCount };
  }
  let text = `≈ ${new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(sum)}`;
  if (unpricedCount > 0) {
    const noun = new Intl.PluralRules("en-US").select(unpricedCount) === "one" ? "card" : "cards";
    text += ` (${unpricedCount} ${noun} unpriced)`;
  }
  return { text, pricedCount: priced.length, unpricedCount };
}

/** "Prices as of Dec 16, 2026" from an ISO timestamp (UTC date, no tz drift). */
export function formatPricesAsOf(iso: string): string {
  const datePart = iso.slice(0, 10);
  const formatted = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(datePart));
  return `Prices as of ${formatted}`;
}
