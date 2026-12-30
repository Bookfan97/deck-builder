"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DeckStats } from "@/components/deck-stats";
import { ImportDialog } from "@/components/import-dialog";
import { LegalityChip } from "@/components/legality-chip";
import { LegalityFlag } from "@/components/legality-flag";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import { saveDeckAction } from "@/app/decks/new/actions";
import { extractKeywords } from "@/lib/suggestions";
import {
  toResult,
  type Game,
  type NormalizedCard,
} from "@/lib/cards/normalize";
import { updateDeckAction } from "@/app/decks/new/actions";
import type { StoredCard } from "@/lib/decks";
import {
  MTG_FORMATS,
  cardFormatIssue,
  type ValidationIssue,
} from "@/lib/validation";

type SearchResult = NormalizedCard;

interface DeckEntry extends SearchResult {
  count: number;
}

function ResultRow({
  card,
  active = false,
  flag = null,
  onAdd,
}: {
  card: SearchResult;
  active?: boolean;
  // Pre-add legality reason from the structured contract (NDA-398).
  flag?: ValidationIssue | null;
  // In the search listbox the parent option owns click/focus/name (an
  // interactive descendant inside role=option is invalid); synergy
  // suggestions keep their own add button.
  onAdd?: (card: SearchResult) => void;
}) {
  const cls = `group flex w-full items-center gap-3 rounded-md border p-2 text-left hover:bg-muted${
    active ? " bg-muted" : ""
  }`;
  // On a muted bg (active or hover) the muted text drops to 4.34:1 —
  // promote it to foreground (measured pair, same as UX-10).
  const sub = active
    ? "block text-xs text-foreground"
    : "block text-xs text-muted-foreground group-hover:text-foreground";
  const plus = active
    ? "text-foreground"
    : "text-muted-foreground group-hover:text-foreground";
  const inner = (
    <>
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
        <span className="block break-words text-sm font-medium">{card.name}</span>
        <span className={sub}>{card.subtitle}</span>
        <LegalityFlag issue={flag} promote={active} />
      </span>
      <span className={`ml-auto text-lg ${plus}`}>+</span>
    </>
  );
  if (onAdd) {
    return (
      <button
        type="button"
        onClick={() => onAdd(card)}
        aria-label={`Add ${card.name} to deck`}
        className={cls}
      >
        {inner}
      </button>
    );
  }
  return <div className={cls}>{inner}</div>;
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
  // Combobox highlight (NDA-392): index into `results`, moved by arrow keys,
  // committed by Enter. Reset in handlers, never in an effect.
  const [activeIndex, setActiveIndex] = useState(-1);
  // Loud acceptance on add (NDA-395): an off-format card still enters the
  // deck (building is not gated — publishing is) but never enters SILENTLY:
  // the shared per-card checker's issue surfaces as a role="alert".
  const [addAlert, setAddAlert] = useState<ValidationIssue | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!query.trim()) return;
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;
    const timer = setTimeout(async () => {
      // Re-asserted here for any future non-handler trigger; the instant
      // pending state is set by the handlers below the lint-clean path.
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
        setActiveIndex(-1);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setSearchError(
            "Search failed — the data service may be unavailable.",
          );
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
    setActiveIndex(-1);
    if (!value.trim()) {
      setResults([]);
      setSearchError(null);
      setSearching(false);
    } else {
      // Pending from the keystroke, not when the debounce fires: the polite
      // region must never announce "none" before the request exists
      // (premature announcement, QA report 2026-12-25).
      setSearching(true);
      setSearchError(null);
    }
  }

  // ARIA combobox keyboard model (NDA-392): arrows move, Enter commits the
  // highlighted (or first) result, Escape clears the query and list.
  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((i) => (i + 1) % results.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((i) => (i <= 0 ? results.length - 1 : i - 1));
      }
    } else if (e.key === "Enter") {
      const card = results[activeIndex >= 0 ? activeIndex : 0];
      if (card) {
        e.preventDefault();
        addCard(card);
        setActiveIndex(-1);
      }
    } else if (e.key === "Escape") {
      handleQueryChange("");
    }
  }

  // One persistent polite region announces every search state transition
  // (searching → count → none); errors keep their separate role="alert".
  const searchStatus = searchError
    ? ""
    : searching
      ? "Searching…"
      : query.trim()
        ? results.length === 0
          ? "No cards found."
          : `${results.length} card${results.length === 1 ? "" : "s"} found.`
        : "";

  // One rules source (NDA-395/398): pre-add row flag AND add-time alert both
  // come from cardFormatIssue — builder format for MTG, Standard for Pokémon.
  function flagFor(card: SearchResult): ValidationIssue | null {
    return cardFormatIssue(game, card, game === "mtg" ? format : "standard");
  }

  function addCard(card: SearchResult) {
    // Same contract as the pre-add flag on the row — one rules source.
    setAddAlert(flagFor(card));
    setDeck((prev) => {
      const existing = prev.find((e) => e.id === card.id);
      if (existing) {
        return prev.map((e) =>
          e.id === card.id ? { ...e, count: e.count + 1 } : e,
        );
      }
      return [...prev, { ...card, count: 1 }];
    });
  }

  function removeCard(id: string) {
    setAddAlert(null);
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
        "None of your cards mention the mechanics suggestions search for (flying, draw, sacrifice…).",
      );
      return;
    }
    setSuggestNotice(null);
    setSuggesting(true);
    setSuggestError(null);
    try {
      const res = await fetch(
        `/api/cards?mode=suggest&kw=${keywords.join(",")}`,
      );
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

    try {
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
    } catch {
      // A rejected action (offline, server down) must not strand the button
      // on "Saving…" — surface it and let the person try again.
      setSaveError("Saving failed — check your connection and try again.");
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Card search pane */}
      <section aria-label="Card search">
        <div className="mb-4 flex flex-wrap gap-2">
          <input
            type="search"
            role="combobox"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            aria-label="Search cards"
            aria-expanded={results.length > 0 && !searchError}
            aria-controls="card-search-listbox"
            aria-activedescendant={
              activeIndex >= 0 ? `card-option-${activeIndex}` : undefined
            }
            aria-autocomplete="list"
            placeholder="Search cards…"
            className="w-full rounded-md border px-3 py-2 text-base sm:w-auto sm:flex-1 sm:text-sm"
          />
          <select
            value={game}
            onChange={(e) => {
              setGame(e.target.value as Game);
              setActiveIndex(-1);
              setAddAlert(null);
              // A game switch re-runs the same query: announce pending now,
              // not when the debounce fires (see handleQueryChange).
              if (query.trim()) setSearching(true);
            }}
            aria-label="Game"
            className="flex-1 rounded-md border px-2 py-2 text-base sm:flex-none sm:text-sm"
          >
            <option value="mtg">Magic</option>
            <option value="pokemon">Pokémon</option>
          </select>
          {game === "mtg" && (
            <select
              value={format}
              onChange={(e) => {
                setFormat(e.target.value);
                setAddAlert(null);
              }}
              aria-label="Format"
              className="flex-1 rounded-md border px-2 py-2 text-base sm:flex-none sm:text-sm"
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
          onImport={(cards, g) => {
            // Commit the detected game with the cards — a Pokémon list
            // imported into the default Magic builder must not save as Magic.
            setGame(g);
            cards.forEach(addCard);
          }}
        />

        {searchError && (
          <ErrorState
            message={searchError}
            onRetry={() => {
              setSearchRetry((n) => n + 1);
              // Pending + error cleared at click time, so the region says
              // "Searching…" before the debounced refetch fires.
              setSearchError(null);
              setSearching(true);
            }}
          />
        )}
        <p role="status" className="text-muted-foreground text-sm">
          {searchStatus}
        </p>

        {addAlert && <ErrorState message={addAlert.message} className="mt-2" />}

        {results.length > 0 && !searchError && (
          <ul
            id="card-search-listbox"
            role="listbox"
            aria-label="Card search results"
            className="space-y-2"
          >
            {results.map((card, i) => (
              <li
                key={card.id}
                id={`card-option-${i}`}
                role="option"
                aria-selected={i === activeIndex}
                // Keep focus in the combobox on pointer selection.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  addCard(card);
                  setActiveIndex(-1);
                }}
                className="cursor-pointer"
              >
                <ResultRow
                  card={card}
                  active={i === activeIndex}
                  flag={flagFor(card)}
                />
                {/* Name comes from visible content (SC 2.5.3: an aria-label
                    must contain it); this hint is clipped, not hidden, so it
                    joins the accessible name after the visible text. */}
                <span className="sr-only">add to deck</span>
              </li>
            ))}
          </ul>
        )}

        {game === "mtg" && deck.length > 0 && (
          <div className="mt-6">
            <button
              type="button"
              onClick={handleSuggest}
              disabled={suggesting}
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted active:translate-y-px disabled:opacity-50"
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
                        <ResultRow
                          card={card}
                          onAdd={addCard}
                          flag={flagFor(card)}
                        />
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
            <span className="flex items-center gap-2">
              <span
                className={`text-sm ${total > 0 ? "" : "text-muted-foreground"}`}
                aria-live="polite"
              >
                {total} card{total === 1 ? "" : "s"}
              </span>
              <LegalityChip game={game} cards={deck} format={format} />
            </span>
          </div>

          {deck.length > 0 && (
            <div className="flex gap-2 border-b px-4 py-3">
              <input
                type="text"
                value={deckName}
                onChange={(e) => setDeckName(e.target.value)}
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
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="shrink-0 rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/80 active:translate-y-px disabled:opacity-50"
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
                    <span className="block break-words text-sm">{entry.name}</span>
                    <span className="block break-words text-xs text-muted-foreground">
                      {entry.subtitle}
                    </span>
                  </span>
                  <span
                    className="text-sm tabular-nums"
                    aria-label={`count ${entry.count}`}
                  >
                    {entry.count}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCard(entry.id)}
                    aria-label={`Remove one ${entry.name}`}
                    className="rounded border px-3 py-1.5 text-sm hover:bg-muted active:translate-y-px"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => addCard(entry)}
                    aria-label={`Add one ${entry.name}`}
                    className="rounded border px-3 py-1.5 text-sm hover:bg-muted active:translate-y-px"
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
