"use client";

import Link from "next/link";
import NumberFlow from "@number-flow/react";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { CardThumb, type PreviewableCard } from "@/components/card-preview";
import { DeckStats, type StatsCard } from "@/components/deck-stats";
import { LegalityChip } from "@/components/legality-chip";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import type { Game } from "@/lib/cards/normalize";

type Entry = StatsCard & { id: string; subtitle: string };

export function DeckPane<T extends Entry>({
  game,
  format,
  deck,
  total,
  deckName,
  onDeckNameChange,
  saving,
  saveLabel,
  onSave,
  saveError,
  saveUpgrade,
  onAdd,
  onRemove,
  onEnlarge,
}: {
  game: Game;
  format: string;
  deck: T[];
  total: number;
  deckName: string;
  onDeckNameChange: (name: string) => void;
  saving: boolean;
  saveLabel: string;
  onSave: () => void;
  saveError: string | null;
  saveUpgrade: boolean;
  onAdd: (entry: T) => void;
  onRemove: (id: string) => void;
  onEnlarge: (card: PreviewableCard) => void;
}) {
  // Rows slide on add/remove; auto-animate honours reduced motion itself.
  const [listRef] = useAutoAnimate<HTMLUListElement>();
  return (
    <div className="rounded-lg border">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="font-mono font-medium">Deck</h2>
        <span className="flex items-center gap-2">
          <span
            className={`font-mono text-sm tabular-nums ${total > 0 ? "" : "text-muted-foreground"}`}
            aria-live="polite"
          >
            {/* The rolling digits are decoration; this is the readable text. */}
            <span className="sr-only">
              {total} card{total === 1 ? "" : "s"}
            </span>
            <span aria-hidden="true">
              <NumberFlow value={total} /> card{total === 1 ? "" : "s"}
            </span>
          </span>
          <LegalityChip game={game} cards={deck} format={format} />
        </span>
      </div>

      {deck.length > 0 && (
        <div className="flex gap-2 border-b px-4 py-3">
          <input
            type="text"
            value={deckName}
            onChange={(e) => onDeckNameChange(e.target.value)}
            placeholder="Untitled deck"
            aria-label="Deck name"
            maxLength={100}
            className="min-w-0 flex-1 rounded-md border px-3 py-1.5 text-base sm:text-sm"
          />
          {deckName.length >= 80 && (
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
              {deckName.length}/100
            </span>
          )}
          <Button type="button" onClick={onSave} disabled={saving} className="shrink-0">
            {saveLabel}
          </Button>
        </div>
      )}
      {saveError && (
        <ErrorState message={saveError} className="border-b px-4 py-2" onRetry={onSave}>
          {saveUpgrade && (
            <>
              {" "}
              <Link href="/pro" className="underline underline-offset-4">
                See Pro
              </Link>
            </>
          )}
        </ErrorState>
      )}

      <DeckStats game={game} cards={deck} format={format} />

      {deck.length === 0 && (
        <EmptyState
          message="Your deck is empty. Search for a card and click + to add it."
          className="p-4"
        />
      )}
      <ul ref={listRef} className="divide-y">
        {deck.map((entry) => (
          <li key={entry.id} className="flex items-center gap-3 px-4 py-2">
            <CardThumb card={entry} interactive onEnlarge={onEnlarge} />
            <span className="min-w-0 flex-1">
              <span className="block break-words text-sm">{entry.name}</span>
              <span className="block break-words text-xs text-muted-foreground">
                {entry.subtitle}
              </span>
            </span>
            <span className="font-mono text-sm tabular-nums" aria-label={`count ${entry.count}`}>
              <NumberFlow value={entry.count} aria-hidden="true" />
            </span>
            <button
              type="button"
              onClick={() => onRemove(entry.id)}
              aria-label={`Remove one ${entry.name}`}
              className={buttonVariants({ variant: "outline" })}
            >
              −
            </button>
            <button
              type="button"
              onClick={() => onAdd(entry)}
              aria-label={`Add one ${entry.name}`}
              className={buttonVariants({ variant: "outline" })}
            >
              +
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
