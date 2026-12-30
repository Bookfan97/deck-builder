"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/feedback";
import type { GalleryDeck } from "@/content/gallery/types";

type Filter = "all" | "mtg" | "pokemon";

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "All" },
  { value: "mtg", label: "Magic" },
  { value: "pokemon", label: "Pokémon" },
];

const BADGE = "rounded border px-1.5 py-0.5 text-xs text-muted-foreground";

function Badges({ deck }: { deck: GalleryDeck }) {
  const gameLabel = deck.game === "mtg" ? "Magic" : "Pokémon";
  return (
    <span className="flex flex-wrap gap-1.5">
      <span className={BADGE}>{gameLabel}</span>
      <span className={BADGE}>Standard</span>
      <span className={BADGE}>{deck.archetype}</span>
    </span>
  );
}

// Showcase layout, approved as Variant B in NDA-325 (prototype PR #8).
// Price slot renders the shared estimate under the same partial rules as
// the deck view (ADR task 9, AC-7).
function DeckCard({
  deck,
  price,
}: {
  deck: GalleryDeck;
  price?: { text: string };
}) {
  const unavailable = price?.text === "Price unavailable";
  return (
    <article className="flex flex-col rounded-lg border p-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
        <h2 className="text-base font-semibold">{deck.name}</h2>
        {price && (
          <span
            className={`shrink-0 text-sm tabular-nums ${
              unavailable ? "text-muted-foreground" : ""
            }`}
          >
            {price.text}
          </span>
        )}
      </div>
      <div className="mt-2">
        <Badges deck={deck} />
      </div>
      <p className="mt-3 flex-1 text-sm text-muted-foreground">{deck.blurb}</p>
      <Link
        href={`/decks/new?gallery=${encodeURIComponent(deck.slug)}`}
        className="mt-4 inline-flex w-fit rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/80 active:translate-y-px"
      >
        Open a copy in the builder
      </Link>
    </article>
  );
}

export function GalleryIndex({
  decks,
  priceBySlug,
}: {
  decks: GalleryDeck[];
  priceBySlug?: Record<string, { text: string }>;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = decks.filter((d) => filter === "all" || d.game === filter);

  return (
    <div>
      <div
        role="group"
        aria-label="Filter decks by game"
        className="mb-6 flex gap-2"
      >
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-md border px-3 py-1.5 text-sm active:translate-y-px ${
              filter === f.value
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState message="No decks match this filter." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {visible.map((deck) => (
            <DeckCard
              key={deck.slug}
              deck={deck}
              price={priceBySlug?.[deck.slug]}
            />
          ))}
        </div>
      )}
    </div>
  );
}
