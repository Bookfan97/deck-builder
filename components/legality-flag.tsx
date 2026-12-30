import type { ValidationIssue } from "@/lib/validation";

/**
 * Inline pre-add legality reason (NDA-398): the message comes straight from
 * the structured validation contract (cardFormatIssue) — no second rules
 * copy anywhere. `promote` swaps the tone to text-foreground on highlighted
 * (bg-muted) rows where destructive-on-muted measures 4.37:1 (the UX-10
 * pair); the words still carry the state.
 */
export function LegalityFlag({
  issue,
  promote = false,
}: {
  issue: ValidationIssue | null;
  promote?: boolean;
}) {
  if (!issue) return null;
  return (
    <span
      className={`mt-0.5 block text-xs leading-[1.4] ${
        promote ? "text-foreground" : "text-destructive group-hover:text-foreground"
      }`}
      title={issue.message}
    >
      {issue.message}
    </span>
  );
}
