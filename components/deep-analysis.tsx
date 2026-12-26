import Link from "next/link";
import { EmptyState } from "@/components/ui/feedback";
import {
  compareToMeta,
  scoreCurveHealth,
  scoreWinCondition,
  type DeckCardDeepInput,
  type DeckScore,
} from "@/lib/analysis/deep";
import { findMetaArchetypes } from "@/content/meta";

/**
 * Pro deep analysis (NDA-308, strategy §4): meta comparison, upgrade
 * suggestions, win-condition and curve-health scoring. Server component, no
 * client JS — the caller renders it only after `deepAnalysisEnabledFor`
 * passes, and renders nothing at all without billing config. The free
 * curve/balance lives in DeckStats and is never gated.
 */
export function DeepAnalysis({
  game,
  format,
  cards,
}: {
  game: "mtg" | "pokemon";
  format: string;
  cards: DeckCardDeepInput[];
}) {
  if (cards.length === 0) return null;

  const meta = compareToMeta(game, format, cards, findMetaArchetypes(game, format));
  const winCondition = scoreWinCondition(game, cards);
  const curveHealth = scoreCurveHealth(game, cards);

  return (
    <div className="mt-4 rounded-lg border px-4 py-3">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium">Deep analysis</h2>
        <span className="rounded border px-1.5 py-0.5 text-xs text-muted-foreground">Pro</span>
      </div>

      <div className="space-y-4">
        <section>
          <h3 className="mb-1 text-xs font-medium text-muted-foreground">Meta comparison</h3>
          {meta ? (
            <>
              <p className="text-sm">
                Closest to <span className="font-medium">{meta.archetype.name}</span> —{" "}
                <span className="tabular-nums">{meta.overlapPercent}%</span> of its cards, which hold{" "}
                <span className="tabular-nums">{meta.archetype.sharePercent}%</span> of top finishes.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Snapshot {meta.archetype.asOf} · {meta.archetype.source}
              </p>
              {meta.upgradesTotal > 0 ? (
                <div className="mt-2">
                  <h4 className="mb-1 text-xs font-medium text-muted-foreground">
                    Upgrade suggestions
                  </h4>
                  <ul className="space-y-0.5">
                    {meta.upgrades.map((u) => (
                      <li key={u.name} className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="min-w-0 truncate">{u.name}</span>
                        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                          add {u.deficit}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {meta.upgradesTotal > meta.upgrades.length && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      +{meta.upgradesTotal - meta.upgrades.length} more
                    </p>
                  )}
                </div>
              ) : (
                <EmptyState
                  message="You already match this list — no upgrades suggested."
                  className="mt-2"
                />
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              No meta snapshot for this format yet — check back after a refresh.
            </p>
          )}
        </section>

        <ScoreBlock title="Win condition" score={winCondition} />
        <ScoreBlock title="Curve health" score={curveHealth} />
      </div>
    </div>
  );
}

function ScoreBlock({ title, score }: { title: string; score: DeckScore }) {
  return (
    <section>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h3 className="text-xs font-medium text-muted-foreground">{title}</h3>
        <span className="text-xs tabular-nums text-muted-foreground">{score.score}/100</span>
      </div>
      <ul className="space-y-0.5">
        {score.checks.map((check) => (
          <li key={check.label} className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0">
              <span aria-hidden className="mr-1.5">
                {check.pass ? "✓" : "✗"}
              </span>
              <span className={check.pass ? "" : "text-destructive"}>{check.label}</span>
            </span>
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
              {check.detail}
            </span>
          </li>
        ))}
      </ul>
      <span className="sr-only">
        {score.score} out of 100: {score.checks.filter((c) => c.pass).length} of{" "}
        {score.checks.length} checks passed
      </span>
    </section>
  );
}

/** The locked state shown to free/signed-out viewers when billing is on. */
export function DeepAnalysisUpsell() {
  return (
    <p className="mt-4 text-sm text-muted-foreground">
      Deep analysis — meta comparison, upgrades, scoring — is a Pro feature.{" "}
      <Link href="/pro" className="underline underline-offset-4">
        See Pro
      </Link>
    </p>
  );
}
