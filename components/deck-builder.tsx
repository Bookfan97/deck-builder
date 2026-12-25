"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DeckStats } from "@/components/deck-stats";
import { ImportDialog } from "@/components/import-dialog";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import { saveDeckAction } from "@/app/decks/new/actions";
import { extractKeywords } from "@/lib/suggestions";
import { toResult, type Game, type NormalizedCard } from "@/lib/cards/normalize";
import { updateDeckAction } from "@/app/decks/new/actions";
import type { StoredCard } from "@/lib/decks";
import { MTG_FORMATS } from "@/lib/validation";

type SearchResult = NormalizedCard;

interface DeckEntry extends SearchResult {
  count: number;
}

function ResultRow({
  card,
  onAdd,
}: {
  card: SearchResult;
  onAdd: (card: SearchResult) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onAdd(card)}
      className="flex w-full items-center gap-3 rounded-md border p-2 text-left hover:bg-muted"
      aria-label={`Add ${card.name} to deck`}
    >
      {card.image ? (
        <div className="relative aspect-[5/7] w-10 shrink-0 overflow-hidden rounded">
          <Image
            src={card.image}
            alt=""
            fill
            sizes="40px"
            className="object-contain"
          />
        </div>
      ) : (
        <div className="aspect-[5/7] w-10 shrink-0 rounded bg-muted" />
      )}
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium">{card.name}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {card.subtitle}
        </span>
      </span>
      <span className="ml-auto text-lg text-muted-foreground">+</span>
    </button>
  );
}

export function DeckBuilder({
  deckId,
  editToken,
  initialGame,
  initialName,
  initialDeck,
  initialFormat,
}: {
  deckId?: string;
  editToken?: string;
  initialGame?: Game;
  initialName?: string;
  initialDeck?: StoredCard[];
  initialFormat?: string;
} = {}) {
  const editing = Boolean(deckId && editToken);
  const [game, setGame] = useState<Game>(initialGame ?? "mtg");
  const [format, setFormat] = useState(initialFormat ?? "standard");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  // Bumped by the search error's retry button; part of the fetch effect's
  // deps so retrying re-runs the same query.
  const [searchRetry, setSearchRetry] = useState(0);
  const [deckName, setDeckName] = useState(initialName ?? "");
  const [deck, setDeck] = useState<DeckEntry[]>(
    (initialDeck ?? []).map((c) => ({ ...c, subtitle: c.subtitle ?? "" })),
  );
  const [justSaved, setJustSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveUpgrade, setSaveUpgrade] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [suggesting, setSuggesting] = useState(false);
  const [suggestError, setSuggestError] = useState<string | null>(null);
  const [suggestNotice, setSuggestNotice] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!query.trim()) return;
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;
    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        const res = await fetch(
          `/api/cards?q=${encodeURIComponent(query)}&game=${game}`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error();
        const body = (await res.json()) as { cards: Record<string, unknown>[] };
        setResults(body.cards.map((c) => toResult(c, game)));
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setSearchError("Search failed — the data service may be unavailable.");
        }
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, game, searchRetry]);

  function handleQueryChange(value: string) {
    setQuery(value);
    if (!value.trim()) {
      setResults([]);
      setSearchError(null);
      setSearching(false);
    }
  }

  function addCard(card: SearchResult) {
    setDeck((prev) => {
      const existing = prev.find((e) => e.id === card.id);
      if (existing) {
        return prev.map((e) => (e.id === card.id ? { ...e, count: e.count + 1 } : e));
      }
      return [...prev, { ...card, count: 1 }];
    });
  }

  function removeCard(id: string) {
    setDeck((prev) =>
      prev
        .map((e) => (e.id === id ? { ...e, count: e.count - 1 } : e))
        .filter((e) => e.count > 0),
    );
  }

  const total = deck.reduce((sum, e) => sum + e.count, 0);

  async function handleSuggest() {
    const keywords = extractKeywords(
      deck.flatMap((e) => [e.oracleText ?? "", e.subtitle]),
    );
    if (keywords.length === 0) {
      // Never a silent no-op (NDA-391): say why nothing happened.
      setSuggestNotice(
        "No card text to search on — suggestions need cards with rules text.",
      );
      return;
    }
    setSuggestNotice(null);
    setSuggesting(true);
    setSuggestError(null);
    try {
      const res = await fetch(`/api/cards?mode=suggest&kw=${keywords.join(",")}`);
      if (!res.ok) throw new Error();
      const body = (await res.json()) as { cards: Record<string, unknown>[] };
      setSuggestions(body.cards.map((c) => toResult(c, "mtg")).slice(0, 8));
    } catch {
      setSuggestError("Suggestions are unavailable right now.");
    } finally {
      setSuggesting(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    setSaveUpgrade(false);
    const input = {
      name: deckName.trim() || "Untitled deck",
      game,
      format: game === "mtg" ? format : "standard",
      cards: deck,
    };

    if (editing) {
      const result = await updateDeckAction({
        id: deckId,
        editToken,
        deck: input,
      });
      setSaving(false);
      if ("error" in result) {
        setSaveError(result.error);
      } else {
        setJustSaved(true);
        setTimeout(() => setJustSaved(false), 2000);
      }
      return;
    }

    const result = await saveDeckAction(input);
    if ("error" in result) {
      setSaveError(result.error);
      setSaveUpgrade("upgrade" in result && result.upgrade === true);
      setSaving(false);
    } else {
      // The edit token rides along so the creator can edit; share links omit it.
      router.push(`/decks/${result.id}?edit=${result.editToken}`);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Card search pane */}
      <section aria-label="Card search">
        <div className="mb-4 flex flex-wrap gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search cards…"
            aria-label="Search cards"
            className="flex-1 rounded-md border px-3 py-2 text-base sm:text-sm"
          />
          <select
            value={game}
            onChange={(e) => setGame(e.target.value as Game)}
            aria-label="Game"
            className="rounded-md border px-2 py-2 text-sm"
          >
            <option value="mtg">Magic</option>
            <option value="pokemon">Pokémon</option>
          </select>
          {game === "mtg" && (
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              aria-label="Format"
              className="rounded-md border px-2 py-2 text-sm"
            >
              {MTG_FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </option>
              ))}
            </select>
          )}
        </div>

        <ImportDialog
          game={game}
          onImport={(cards) => cards.forEach(addCard)}
        />

        {searchError && (
          <ErrorState
            message={searchError}
            onRetry={() => setSearchRetry((n) => n + 1)}
          />
        )}
        {searching && (
          <p role="status" className="text-muted-foreground text-sm">
            Searching…
          </p>
        )}

        <ul className="space-y-2">
          {results.map((card) => (
            <li key={card.id}>
              <ResultRow card={card} onAdd={addCard} />
            </li>
          ))}
        </ul>
        {query && !searching && !searchError && results.length === 0 && (
          <EmptyState message="No cards found." />
        )}

        {game === "mtg" && deck.length > 0 && (
          <div className="mt-6">
            <button
              type="button"
              onClick={handleSuggest}
              disabled={suggesting}
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
            >
              {suggesting ? "Finding…" : "Suggest synergy cards"}
            </button>
            {suggestError && (
              <ErrorState message={suggestError} className="mt-2" />
            )}
            {suggestNotice && (
              <p role="status" className="mt-2 text-sm text-muted-foreground">
                {suggestNotice}
              </p>
            )}
            {suggestions.length > 0 && (
              <div className="mt-4">
                <h2 className="mb-2 text-sm font-medium text-muted-foreground">
                  Synergy suggestions
                </h2>
                <ul className="space-y-2">
                  {suggestions
                    .filter((s) => !deck.some((d) => d.id === s.id))
                    .map((card) => (
                      <li key={card.id}>
                        <ResultRow card={card} onAdd={addCard} />
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Deck pane */}
      <section aria-label="Deck list" className="lg:sticky lg:top-4 self-start">
        <div className="rounded-lg border">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="font-medium">Deck</h2>
            <span
              className={`text-sm ${total > 0 ? "" : "text-muted-foreground"}`}
              aria-live="polite"
            >
              {total} card{total === 1 ? "" : "s"}
            </span>
          </div>

          {deck.length > 0 && (
            <div className="flex gap-2 border-b px-4 py-3">
              <input
                type="text"
                value={deckName}
                onChange={(e) => setDeckName(e.target.value)}
                placeholder="Deck name"
                aria-label="Deck name"
                maxLength={100}
                className="min-w-0 flex-1 rounded-md border px-3 py-1.5 text-base sm:text-sm"
              />
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="shrink-0 rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
              >
                {justSaved
                  ? "Saved ✓"
                  : saving
                    ? "Saving…"
                    : editing
                      ? "Update"
                      : "Save"}
              </button>
            </div>
          )}
          {saveError && (
            <ErrorState
              message={saveError}
              className="border-b px-4 py-2"
              onRetry={handleSave}
            >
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

          {deck.length === 0 ? (
            <EmptyState
              message="Your deck is empty. Search for a card and click + to add it."
              className="p-4"
            />
          ) : (
            <ul className="divide-y">
              {deck.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center gap-3 px-4 py-2"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm">{entry.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {entry.subtitle}
                    </span>
                  </span>
                  <span className="text-sm tabular-nums" aria-label={`count ${entry.count}`}>
                    {entry.count}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCard(entry.id)}
                    aria-label={`Remove one ${entry.name}`}
                    className="rounded border px-3 py-1.5 text-sm hover:bg-muted"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => addCard(entry)}
                    aria-label={`Add one ${entry.name}`}
                    className="rounded border px-3 py-1.5 text-sm hover:bg-muted"
                  >
                    +
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
