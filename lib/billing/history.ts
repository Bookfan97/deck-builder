// Pro deck history gate (ADR 0005). One question, one answer: should this
// owner's edits be recorded and their history shown?
import { billingConfig } from "./checkout";
import { getEntitlement, isPro } from "./entitlement";

/**
 * True only when billing is configured and the owner is Pro. Unlike the deck
 * cap this fails CLOSED: history is a paid perk, so on an entitlement outage
 * nothing is recorded (the edit itself still saves).
 */
export async function historyEnabledFor(ownerId: string): Promise<boolean> {
  if (!billingConfig()) return false;
  try {
    return isPro(await getEntitlement(ownerId));
  } catch {
    return false;
  }
}
