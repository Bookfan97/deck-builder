import { validateDeck, type DeckCardInput } from "@/lib/validation";

/**
 * Persistent legal/not-legal glance chip (NDA-395). Reads the SAME
 * validateDeck output DeckStats renders — no second source of truth.
 * Reasons stay in DeckStats' announced list (and the chip's title for
 * pointer users), so the chip itself carries no live role.
 * Hidden for an empty deck, matching DeckStats.
 */
export function LegalityChip({
  game,
  cards,
  format,
}: {
  game: "mtg" | "pokemon";
  cards: DeckCardInput[];
  format: string;
}) {
  if (cards.length === 0) return null;
  const issues = validateDeck(game, cards, format);
  if (issues.length === 0) {
    return (
      <span className="rounded border px-1.5 py-0.5 text-xs text-success">
        <span aria-hidden="true">✓</span> Legal
      </span>
    );
  }
  return (
    <span
      className="rounded border px-1.5 py-0.5 text-xs text-destructive"
      title={issues.map((i) => i.message).join("\n")}
    >
      <span aria-hidden="true">✗</span> {issues.length} issue
      {issues.length === 1 ? "" : "s"}
    </span>
  );
}
