// Pro deep-analysis gate (NDA-308, strategy §4). One question, one answer:
// may this viewer see the deep parts (meta comparison, upgrades, scoring)?
// Fail-closed like the history gate: no billing config, no session, a missing
// entitlement row or a lookup error all keep the deep panel hidden. The free
// curve/balance never asks this — it renders before any gate is consulted.
import { billingConfig } from "./checkout";
import { getEntitlement, isPro } from "./entitlement";

/**
 * True only when billing is configured, there is a signed-in viewer, and
 * their subscription is `active`. The viewer's entitlement (not the deck
 * owner's): deep analysis is a capability of the Pro account doing the
 * looking, the same way ad-free is — an unclaimed shared deck stays analyzable
 * by any Pro viewer, and a free viewer never unlocks it by opening their own
 * deck.
 */
export async function deepAnalysisEnabledFor(userId: string | null): Promise<boolean> {
  if (!billingConfig() || !userId) return false;
  try {
    return isPro(await getEntitlement(userId));
  } catch {
    // Deliberate fail-closed exception to the "log with context" rule, same
    // as historyEnabledFor: an entitlement outage must hide the paid panel,
    // and the caller has no error channel worth surfacing to a viewer.
    return false;
  }
}
