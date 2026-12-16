"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { validateDeck } from "@/lib/validation";
import { analyzeDeck } from "@/lib/analysis";

type Game = "mtg" | "pokemon";

interface SearchResult {
  id: string;
  name: string;
  subtitle: string;
  image?: string;
  /** MTG: type_line has the Basic + Land supers (lands exempt from 4-copy rule) */
  basicLand?: boolean;
  /** MTG: Scryfall legalities.standard === "legal" */
  standardLegal?: boolean;
  /** MTG: Scryfall cmc, drives the mana curve */
  cmc?: number;
  /** Pokémon: basic Energy (exempt from 4-copy rule) */
  basicEnergy?: boolean;
}

interface DeckEntry extends SearchResult {
  count: number;
}

function toResult(card: Record<string, unknown>, game: Game): SearchResult {
  if (game === "mtg") {
    const c = card as {
      id: string;
      name: string;
      type_line: string;
      cmc?: number;
      image_uris?: { small?: string };
      legalities?: Record<string, string>;
    };
    const typeLine = c.type_line ?? "";
    return {
      id: c.id,
      name: c.name,
      subtitle: typeLine,
      image: c.image_uris?.small,
      basicLand: typeLine.includes("Basic") && typeLine.includes("Land"),
      standardLegal: c.legalities
        ? c.legalities.standard === "legal"
        : undefined,
      cmc: typeof c.cmc === "number" ? c.cmc : 0,
    };
  }
  const c = card as {
    id: string;
    name: string;
    supertype: string;
    subtypes: string[];
    images: { small: string };
  };
  return {
    id: c.id,
    name: c.name,
    subtitle: [c.supertype, ...c.subtypes].join(" — "),
    image: c.images.small,
    basicEnergy:
      c.supertype === "Energy" && c.subtypes.includes("Basic"),
  };
}

export function DeckBuilder() {
  const [game, setGame] = useState<Game>("mtg");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [deck, setDeck] = useState<DeckEntry[]>([]);
  const abortRef = useRef<AbortController | null>(null);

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
  }, [query, game]);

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
  const issues = validateDeck(game, deck);
  const analysis = analyzeDeck(
    game,
    deck.map((e) => ({
      name: e.name,
      count: e.count,
      typeLine: game === "mtg" ? e.subtitle : undefined,
      cmc: e.cmc,
      supertype: game === "pokemon" ? e.subtitle.split(" — ")[0] : undefined,
    })),
  );
  const maxCurve = Math.max(...(analysis.curve ?? []).map((b) => b.count), 1);
  const maxBalance = Math.max(...analysis.balance.map((b) => b.count), 1);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Card search pane */}
      <section aria-label="Card search">
        <div className="mb-4 flex gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search cards…"
            aria-label="Search cards"
            className="flex-1 rounded-md border px-3 py-2 text-sm"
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
        </div>

        {searchError && <p className="text-destructive text-sm">{searchError}</p>}
        {searching && <p className="text-muted-foreground text-sm">Searching…</p>}

        <ul className="space-y-2">
          {results.map((card) => (
            <li key={card.id}>
              <button
                type="button"
                onClick={() => addCard(card)}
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
                  <span className="block truncate text-sm font-medium">
                    {card.name}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {card.subtitle}
                  </span>
                </span>
                <span className="ml-auto text-lg text-muted-foreground">+</span>
              </button>
            </li>
          ))}
        </ul>
        {query && !searching && !searchError && results.length === 0 && (
          <p className="text-muted-foreground text-sm">No cards found.</p>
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

          {deck.length > 0 &&
            (issues.length > 0 ? (
              <ul className="space-y-1 border-b px-4 py-3">
                {issues.map((issue, i) => (
                  <li
                    key={`${issue.rule}-${i}`}
                    className="text-sm text-destructive"
                  >
                    {issue.message}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-b px-4 py-3 text-sm text-success">
                ✓ Standard-legal
              </p>
            ))}

          {deck.length > 0 && (
            <div className="space-y-3 border-b px-4 py-3">
              {analysis.curve && (
                <div>
                  <h3 className="mb-1 text-xs font-medium text-muted-foreground">
                    Mana curve
                  </h3>
                  <div className="flex h-20 items-end gap-1">
                    {analysis.curve.map((bar) => (
                      <div
                        key={bar.label}
                        className="flex h-full flex-1 flex-col items-center justify-end gap-0.5"
                      >
                        {bar.count > 0 && (
                          <span className="text-[10px] tabular-nums">
                            {bar.count}
                          </span>
                        )}
                        <span
                          className="w-full rounded-t-sm bg-primary"
                          style={{
                            height: `${Math.max((bar.count / maxCurve) * 100, bar.count > 0 ? 4 : 0)}%`,
                          }}
                        />
                        <span className="text-[10px] text-muted-foreground">
                          {bar.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <h3 className="mb-1 text-xs font-medium text-muted-foreground">
                  Balance
                </h3>
                <ul className="space-y-1">
                  {analysis.balance.map((bar) => (
                    <li
                      key={bar.label}
                      className="flex items-center gap-2 text-xs"
                    >
                      <span className="w-24 shrink-0 truncate text-muted-foreground">
                        {bar.label}
                      </span>
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <span
                          className="block h-full rounded-full bg-muted-foreground"
                          style={{
                            width: `${(bar.count / maxBalance) * 100}%`,
                          }}
                        />
                      </span>
                      <span className="w-6 shrink-0 text-right tabular-nums">
                        {bar.count}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {deck.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">
              Your deck is empty. Search for a card and click + to add it.
            </p>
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
                    className="rounded border px-2 py-0.5 text-sm hover:bg-muted"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => addCard(entry)}
                    aria-label={`Add one ${entry.name}`}
                    className="rounded border px-2 py-0.5 text-sm hover:bg-muted"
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
