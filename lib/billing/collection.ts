// Collection gate (NDA-319, strategy §4: born inside Pro, never retro-gated).
// Same fail-closed shape as historyEnabledFor: no billing config → off, an
// entitlement outage → off. The check lives here, not in the UI, so every
// collection path (page and import action) asks the same question.
import { billingConfig } from "./checkout";
import { getEntitlement, isPro } from "./entitlement";

/** True only when billing is configured and the account is Pro. */
export async function collectionEnabledFor(userId: string): Promise<boolean> {
  if (!billingConfig()) return false;
  try {
    return isPro(await getEntitlement(userId));
  } catch {
    return false;
  }
}
