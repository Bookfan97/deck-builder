"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import {
  CardDialog,
  CardThumb,
  type PreviewableCard,
} from "@/components/card-preview";
import { DeckPane } from "@/components/deck-pane";
import { ImportDialog } from "@/components/import-dialog";
import { LegalityFlag } from "@/components/legality-flag";
import { ErrorState } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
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
  onEnlarge,
}: {
  card: SearchResult;
  onEnlarge?: (card: PreviewableCard) => void;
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
      <CardThumb card={card} onEnlarge={onEnlarge} />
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
  // On by default: a search should offer cards the deck can legally use.
  const [legalOnly, setLegalOnly] = useState(true);
  const [preview, setPreview] = useState<PreviewableCard | null>(null);
  const [deckOpen, setDeckOpen] = useState(false);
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
          `/api/cards?q=${encodeURIComponent(query)}&game=${game}${
            legalOnly && game === "mtg" ? `&legal=${format}` : ""
          }`,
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
  }, [query, game, searchRetry, legalOnly, format]);

  // The search pane scrolls on its own, so keep the highlighted row in view.
  useEffect(() => {
    if (activeIndex < 0) return;
    document
      .getElementById(`card-option-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  // The phone deck sheet has no place on the two-pane layout.
  useEffect(() => {
    if (!deckOpen) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => wide.matches && setDeckOpen(false);
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, [deckOpen]);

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

  // Magic is filtered by the search itself; Pokémon by the shared checker.
  const shown =
    legalOnly && game === "pokemon"
      ? results.filter((c) => !cardFormatIssue(game, c, "standard"))
      : results;

  // ARIA combobox keyboard model (NDA-392): arrows move, Enter commits the
  // highlighted (or first) result, Escape clears the query and list.
  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (shown.length > 0) {
        setActiveIndex((i) => (i + 1) % shown.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (shown.length > 0) {
        setActiveIndex((i) => (i <= 0 ? shown.length - 1 : i - 1));
      }
    } else if (e.key === "Enter") {
      const card = shown[activeIndex >= 0 ? activeIndex : 0];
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
        ? shown.length === 0
          ? "No cards found."
          : `${shown.length} card${shown.length === 1 ? "" : "s"} found.`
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
        `/api/cards?mode=suggest&kw=${keywords.join(",")}${
          legalOnly ? `&legal=${format}` : ""
        }`,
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

  const deckPane = (
    <DeckPane
      game={game}
      format={format}
      deck={deck}
      total={total}
      deckName={deckName}
      onDeckNameChange={setDeckName}
      saving={saving}
      saveLabel={
        justSaved ? "Saved ✓" : saving ? "Saving…" : editing ? "Update" : "Save"
      }
      onSave={handleSave}
      saveError={saveError}
      saveUpgrade={saveUpgrade}
      onAdd={addCard}
      onRemove={removeCard}
      onEnlarge={setPreview}
    />
  );

  return (
    <div className="flex flex-col gap-6 lg:grid lg:h-[calc(100dvh-11rem)] lg:min-h-128 lg:grid-cols-2">
      {/* Card search pane */}
      <section aria-label="Card search" className="relative lg:overflow-y-auto lg:px-1 lg:pb-1">
        <div className="z-10 mb-4 flex flex-wrap gap-2 bg-background lg:sticky lg:top-0 lg:py-1">
          <input
            type="search"
            role="combobox"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            aria-label="Search cards"
            aria-expanded={shown.length > 0 && !searchError}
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
                setActiveIndex(-1);
                if (legalOnly && query.trim()) setSearching(true);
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
          <label className="flex w-full items-center gap-2 font-mono text-sm">
            <input
              type="checkbox"
              checked={legalOnly}
              onChange={(e) => {
                setLegalOnly(e.target.checked);
                setActiveIndex(-1);
                if (query.trim()) setSearching(true);
              }}
              className="size-4"
            />
            Legal only
          </label>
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

        {legalOnly && !searching && !searchError && query.trim() && shown.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Turn off “Legal only” to include cards outside the format.
          </p>
        )}

        {addAlert && <ErrorState message={addAlert.message} className="mt-2" />}

        {shown.length > 0 && !searchError && (
          <ul
            id="card-search-listbox"
            role="listbox"
            aria-label="Card search results"
            className="space-y-2"
          >
            {shown.map((card, i) => (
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
                className="cursor-pointer scroll-mt-32"
              >
                <ResultRow
                  card={card}
                  active={i === activeIndex}
                  flag={flagFor(card)}
                  onEnlarge={setPreview}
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
            <Button
              type="button"
              onClick={handleSuggest}
              disabled={suggesting}
              variant="outline"
              size="lg"
            >
              {suggesting ? "Finding…" : "Suggest synergy cards"}
            </Button>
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

      {/* Deck pane: beside the search on wide screens, a sheet on phones. */}
      <section aria-label="Deck list" className="relative hidden lg:block lg:overflow-y-auto">
        {deckPane}
      </section>

      <Dialog.Root open={deckOpen} onOpenChange={setDeckOpen}>
        <div className="sticky bottom-0 z-20 -mx-4 border-t bg-background px-4 py-3 lg:hidden">
          <Dialog.Trigger asChild>
            <Button type="button" size="lg" className="w-full">
              View deck · {total} card{total === 1 ? "" : "s"}
            </Button>
          </Dialog.Trigger>
        </div>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-background/80 lg:hidden" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-x-0 bottom-0 z-40 max-h-[85dvh] overflow-y-auto rounded-t-lg border-t bg-background p-3 lg:hidden"
          >
            <div className="mb-2 flex items-center justify-between">
              <Dialog.Title className="font-mono text-sm font-medium">
                Your deck
              </Dialog.Title>
              <Dialog.Close asChild>
                <Button type="button" variant="outline">
                  Close
                </Button>
              </Dialog.Close>
            </div>
            <section aria-label="Deck list">{deckPane}</section>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <CardDialog card={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
