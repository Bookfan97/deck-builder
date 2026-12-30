"use client";

import { useMemo, useState } from "react";
import { sniffAndParse, type ParseResult } from "@/lib/import";
import { ErrorState } from "@/components/ui/feedback";
import { toResult, type Game, type NormalizedCard } from "@/lib/cards/normalize";

interface ResolveResponse {
  resolved: Array<{ i: number; card: Record<string, unknown>; note?: string }>;
  unmatched: Array<{ i: number; reason: string }>;
}

interface ReviewRow {
  name: string;
  count: number;
  card?: Record<string, unknown>;
  foil?: boolean;
  note?: string;
  problem?: string;
}

export function ImportDialog({
  game,
  onImport,
}: {
  game: Game;
  /** The second argument is the game sniffed from the list itself. */
  onImport: (cards: NormalizedCard[], game: Game) => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [resolving, setResolving] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);
  // Only transient (fetch) failures can succeed on retry; the client-side
  // pre-check re-fails by definition, so its error renders without one.
  const [resolveRetryable, setResolveRetryable] = useState(true);
  const [review, setReview] = useState<ReviewRow[] | null>(null);

  const parsed: ParseResult | null = useMemo(
    () => (text.trim() ? sniffAndParse(text) : null),
    [text],
  );

  async function handleResolve() {
    if (!parsed || parsed.cards.length === 0) return;
    if (parsed.cards.length > 200) {
      setResolveError("Lists over 200 cards aren't supported — import in batches.");
      setResolveRetryable(false);
      return;
    }
    setResolving(true);
    setResolveError(null);
    setResolveRetryable(true);
    try {
      const res = await fetch("/api/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game: parsed.format,
          cards: parsed.cards.map((c) => ({
            name: c.name,
            set: c.set,
            collectorNumber: c.collectorNumber,
          })),
        }),
      });
      if (!res.ok) throw new Error();
      const body = (await res.json()) as ResolveResponse;

      const byIndex = new Map(body.resolved.map((r) => [r.i, r]));
      const problems = new Map(body.unmatched.map((u) => [u.i, u.reason]));
      setReview(
        parsed.cards.map((c, i) => {
          const hit = byIndex.get(i);
          return {
            name: c.name,
            count: c.count,
            card: hit?.card,
            foil: c.foil,
            note: hit?.note,
            problem: problems.get(i),
          };
        }),
      );
    } catch {
      setResolveError("Card lookup failed — try again.");
    } finally {
      setResolving(false);
    }
  }

  function handleImport() {
    if (!review) return;
    // Cards were resolved as the sniffed game; tag and commit them with it
    // so an import can't land in a deck of the wrong game.
    const detected = parsed?.format ?? game;
    const cards: NormalizedCard[] = [];
    for (const row of review) {
      if (!row.card) continue;
      const normalized = toResult(row.card, detected);
      if (row.foil) normalized.foil = true;
      for (let i = 0; i < row.count; i++) cards.push(normalized);
    }
    if (cards.length > 0) {
      onImport(cards, detected);
      reset();
      setOpen(false);
    }
  }

  function reset() {
    setText("");
    setReview(null);
    setResolveError(null);
  }

  const matchedCount = review?.filter((r) => r.card).reduce((s, r) => s + r.count, 0) ?? 0;
  const totalParsed = parsed?.cards.reduce((s, c) => s + c.count, 0) ?? 0;

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="text-sm text-primary underline-offset-4 hover:underline"
        aria-expanded={open}
      >
        {open ? "Close import" : "Import a deck list"}
      </button>

      {open && (
        <div className="mt-2 rounded-md border p-3">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setReview(null);
            }}
            placeholder={
              game === "mtg"
                ? "Paste a deck list — 4 Lightning Bolt (M11) 146 …"
                : "Paste a PTCGL list — 3 Chien-Pao ex PAL 61 …"
            }
            aria-label="Deck list to import"
            rows={6}
            className="w-full rounded-md border px-3 py-2 text-base sm:text-sm"
          />

          {parsed && !review && (
            <>
              <p className="mt-2 text-sm text-muted-foreground">
                Detected {parsed.format === "mtg" ? "Magic" : "Pokémon"} —{" "}
                {totalParsed} card{totalParsed === 1 ? "" : "s"} parsed
                {parsed.unmatched.length > 0 &&
                  `, ${parsed.unmatched.length} line${parsed.unmatched.length === 1 ? "" : "s"} need${parsed.unmatched.length === 1 ? "s" : ""} attention`}
                .
              </p>
              {parsed.unmatched.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {parsed.unmatched.map((u) => (
                    <li key={u.line} className="text-sm text-destructive">
                      Line {u.line}: {u.reason} — “{u.text}”
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={handleResolve}
                disabled={resolving || parsed.cards.length === 0}
                className="mt-3 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/80 active:translate-y-px disabled:opacity-50"
              >
                {resolving ? "Finding cards…" : "Find cards"}
              </button>
            </>
          )}

          {/* One persistent live region: pending and result both announce. */}
          <span role="status" className="sr-only">
            {resolving
              ? "Finding cards…"
              : review
                ? "Cards ready to review."
                : ""}
          </span>
          {resolveError && (
            <ErrorState
              message={resolveError}
              className="mt-2"
              onRetry={resolveRetryable ? handleResolve : undefined}
            />
          )}

          {review && (
            <>
              <ul role="status" className="mt-3 max-h-64 space-y-1 overflow-y-auto">
                {review.map((row, i) => (
                  <li key={i} className="text-sm">
                    {row.card ? (
                      <span>
                        ✓ {row.count}× {String(row.card.name)}
                        {row.note && (
                          <span className="text-muted-foreground"> — {row.note}</span>
                        )}
                      </span>
                    ) : (
                      <span className="text-destructive">
                        ✗ {row.count}× {row.name} — {row.problem}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={handleImport}
                  disabled={matchedCount === 0}
                  className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/80 active:translate-y-px disabled:opacity-50"
                >
                  Import {matchedCount} card{matchedCount === 1 ? "" : "s"}
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-md border px-4 py-2 text-sm hover:bg-muted active:translate-y-px"
                >
                  Start over
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
