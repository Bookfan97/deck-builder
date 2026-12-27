import type { Metadata } from "next";
import { galleryDecks } from "@/content/gallery";
import { jsonLdHtml } from "@/lib/json-ld";
import { GalleryIndex } from "@/components/gallery-index";
import {
  getDeckPrices,
  summarizeDeckPrices,
  formatPricesAsOf,
} from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Pre-built decks — Deck Builder",
  description:
    "Curated, Standard legal Magic and Pokémon decks, ready to copy straight into the builder. Prices are market estimates in USD.",
};

// ItemList structured data for the gallery (ADR 0001 AC-1).
function itemListJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Pre-built decks",
    itemListElement: galleryDecks.map((deck, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: deck.name,
      url: `/decks/new?gallery=${encodeURIComponent(deck.slug)}`,
    })),
  };
}

export default async function GalleryPage() {
  // Per-deck estimates reuse the shared24h price cache (ADR task 9, AC-7).
  const priced = await Promise.all(
    galleryDecks.map(async (deck) => {
      const { prices, fetchedAt } = await getDeckPrices(
        deck.game,
        deck.cards.map((c) => c.id),
      );
      const summary = summarizeDeckPrices(
        deck.cards.map((c) => ({ price: prices.get(c.id) ?? null, count: c.count })),
      );
      return { slug: deck.slug, text: summary.text, fetchedAt };
    }),
  );
  const priceBySlug = Object.fromEntries(
    priced.map((p) => [p.slug, { text: p.text }]),
  );
  // Conservative as-of: the oldest data any card on the page is showing.
  const oldest = priced.map((p) => p.fetchedAt).sort()[0];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Pre-built decks</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Curated, legal, and ready to copy into the builder. Prices are market
          estimates in USD.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {formatPricesAsOf(oldest)}
        </p>
      </header>

      <GalleryIndex decks={galleryDecks} priceBySlug={priceBySlug} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(itemListJsonLd()) }}
      />
    </div>
  );
}
