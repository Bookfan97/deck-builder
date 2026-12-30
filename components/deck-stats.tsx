import { validateDeck, type DeckCardInput } from "@/lib/validation";
import { analyzeDeck } from "@/lib/analysis";
import { openingHandOdds } from "@/lib/analysis/odds";

export interface StatsCard extends DeckCardInput {
  subtitle?: string;
  cmc?: number;
  image?: string;
}

/**
 * Validation issues + deck analysis, shared by the builder pane and the
 * saved-deck view. Expects to sit inside a bordered container.
 */
export function DeckStats({
  game,
  cards,
  format = "standard",
  headingLevel = 3,
}: {
  game: "mtg" | "pokemon";
  cards: StatsCard[];
  format?: string;
  /** Deck view sits directly under an h1 (use 2); the builder sits under its h2. */
  headingLevel?: 2 | 3;
}) {
  if (cards.length === 0) return null;
  const H = headingLevel === 2 ? "h2" : "h3";

  const issues = validateDeck(game, cards, format);
  const analysis = analyzeDeck(
    game,
    cards.map((c) => ({
      name: c.name,
      count: c.count,
      typeLine: game === "mtg" ? c.subtitle : undefined,
      cmc: c.cmc,
      supertype: game === "pokemon" ? c.subtitle?.split(" — ")[0] : undefined,
    })),
  );
  const maxCurve = Math.max(...(analysis.curve ?? []).map((b) => b.count), 1);
  const maxBalance = Math.max(...analysis.balance.map((b) => b.count), 1);
  // Opening-hand odds model an MTG opener only; Pokémon prizes six cards
  // before the hand (walkthrough NDA-372 — variant later).
  const odds = game === "mtg" ? openingHandOdds(cards) : [];

  return (
    <>
      {issues.length > 0 ? (
        <ul className="space-y-1 border-b px-4 py-3" aria-live="polite">
          {issues.map((issue, i) => (
            <li key={`${issue.rule}-${i}`} className="text-sm text-destructive">
              {issue.message}
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-b px-4 py-3 text-sm text-success">
          ✓ {format.charAt(0).toUpperCase() + format.slice(1)}-legal
        </p>
      )}

      <div className="space-y-3 border-b px-4 py-3">
        {analysis.curve && (
          <div>
            <H className="mb-1 text-xs font-medium text-muted-foreground">
              Mana curve
            </H>
            <div className="flex h-20 items-end gap-1">
              {analysis.curve.map((bar) => (
                <div
                  key={bar.label}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-0.5"
                >
                  {bar.count > 0 && (
                    <span className="text-xs tabular-nums">
                      {bar.count}
                    </span>
                  )}
                  <span
                    className="w-full rounded-t-sm bg-primary"
                    style={{
                      height: `${Math.max((bar.count / maxCurve) * 100, bar.count > 0 ? 4 : 0)}%`,
                    }}
                  />
                  <span className="text-xs text-muted-foreground">
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div>
          <H className="mb-1 text-xs font-medium text-muted-foreground">
            Balance
          </H>
          <ul className="space-y-1">
            {analysis.balance.map((bar) => (
              <li key={bar.label} className="flex items-center gap-2 text-xs">
                <span className="w-24 shrink-0 truncate text-muted-foreground">
                  {bar.label}
                </span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full bg-muted-foreground"
                    style={{ width: `${(bar.count / maxBalance) * 100}%` }}
                  />
                </span>
                <span className="w-6 shrink-0 text-right tabular-nums">
                  {bar.count}
                </span>
              </li>
            ))}
          </ul>
        </div>
        {odds.length > 0 && (
          <div>
            <H className="mb-1 text-xs font-medium text-muted-foreground">
              Opening hand odds
            </H>
            <ul className="space-y-1">
              {odds.map((tier) => (
                <li key={tier.count} className="text-xs">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-muted-foreground">
                      {tier.count} {tier.count === 1 ? "copy" : "copies"}
                    </span>
                    <span className="tabular-nums">
                      {(tier.inOpening * 100).toFixed(1)}% in 7 ·{" "}
                      {(tier.inTen * 100).toFixed(1)}% in first 10
                    </span>
                  </div>
                  <div className="text-muted-foreground">
                    {tier.names.join(", ")}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </>
  );
}
