// Free cloud-deck cap (ADR 0004 AC-3). Capacity, not one of the five free
// verbs: building, sharing, importing and exporting are never gated.
import { countDecksByOwner } from "@/lib/decks";
import { billingConfig } from "./checkout";
import { getEntitlement, isPro } from "./entitlement";

export const FREE_DECK_CAP = 5;

export const CAP_MESSAGE = `Free accounts keep ${FREE_DECK_CAP} saved decks. Upgrade to Pro for unlimited.`;

/** True when saving one more deck would exceed the cap (`null` = unlimited). */
export function wouldExceedCap(ownedCount: number, cap: number | null): boolean {
  return cap !== null && ownedCount >= cap;
}

/**
 * The cap that applies to this account, `null` meaning unlimited.
 * - Billing unconfigured → unlimited: nobody could buy Pro, so a cap would
 *   only punish (AC-4 dormancy).
 * - Pro → unlimited (the single `isPro` gate).
 * - Lookup failure → unlimited (fail open): the cap protects revenue, not
 *   security, so an entitlement outage must not block saving.
 */
export async function deckCapFor(userId: string): Promise<number | null> {
  if (!billingConfig()) return null;
  try {
    return isPro(await getEntitlement(userId)) ? null : FREE_DECK_CAP;
  } catch {
    return null;
  }
}

/** Server-side gate for creating one more account deck. */
export async function isAtDeckCap(userId: string): Promise<boolean> {
  const cap = await deckCapFor(userId);
  if (cap === null) return false;
  return wouldExceedCap(await countDecksByOwner(userId), cap);
}
