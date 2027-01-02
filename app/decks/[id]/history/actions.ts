"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getDeck, updateDeck, validateDeckInput } from "@/lib/decks";
import { historyEnabledFor } from "@/lib/billing/history";
import { getVersion, isDeckOwner } from "@/lib/history";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function currentUserId(): Promise<string | null> {
  try {
    return (await auth()).userId;
  } catch {
    return null;
  }
}

export type RestoreStatus = "ok" | "denied" | "missing" | "error";

/**
 * Restore one version of a deck you own (ADR 0005 AC-3, AC-4). Everything is
 * re-checked server side: signed-in owner, Pro, and the version belongs to
 * this deck. It goes through updateDeck, so the current contents are saved as
 * a version first and the publish rule is re-applied.
 */
export async function restoreVersion(deckId: string, versionId: string): Promise<RestoreStatus> {
  if (!UUID_RE.test(deckId) || !UUID_RE.test(versionId)) return "missing";
  const userId = await currentUserId();
  const deck = await getDeck(deckId).catch(() => null);
  if (!deck || !isDeckOwner(deck.ownerId, userId)) return "denied";
  if (!userId || !(await historyEnabledFor(userId))) return "denied";

  const version = await getVersion(deckId, versionId).catch(() => null);
  if (!version) return "missing";
  const validated = validateDeckInput({
    name: version.name,
    game: deck.game,
    format: version.format,
    cards: version.cards,
  });
  if (!validated.ok) return "error";

  try {
    const res = await updateDeck(deckId, deck.editToken, validated.data, userId, historyEnabledFor);
    return "error" in res ? "error" : "ok";
  } catch {
    return "error";
  }
}

// Form action for the Restore button; redirects back with a status.
export async function restoreVersionAction(formData: FormData): Promise<void> {
  const deckId = String(formData.get("deckId") ?? "");
  const versionId = String(formData.get("versionId") ?? "");
  const status = await restoreVersion(deckId, versionId);
  if (status === "ok") revalidatePath(`/decks/${deckId}`);
  redirect(`/decks/${deckId}/history?restored=${status}`);
}
