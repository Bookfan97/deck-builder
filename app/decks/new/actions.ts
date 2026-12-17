"use server";

import { saveDeck, updateDeck, validateDeckInput } from "@/lib/decks";

export type SaveDeckResult = { id: string; editToken: string } | { error: string };

export async function saveDeckAction(input: unknown): Promise<SaveDeckResult> {
  const validated = validateDeckInput(input);
  if (!validated.ok) return { error: validated.error };

  try {
    const { id, editToken } = await saveDeck(validated.data);
    return { id, editToken };
  } catch {
    return { error: "Saving failed — try again." };
  }
}

export type UpdateDeckActionResult = { ok: true } | { error: string };

export async function updateDeckAction(input: {
  id?: unknown;
  editToken?: unknown;
  deck?: unknown;
}): Promise<UpdateDeckActionResult> {
  const UUID_RE =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (typeof input.id !== "string" || !UUID_RE.test(input.id)) {
    return { error: "Invalid deck id." };
  }
  if (typeof input.editToken !== "string" || !UUID_RE.test(input.editToken)) {
    return { error: "Edit link is invalid or the deck was removed." };
  }
  const validated = validateDeckInput(input.deck);
  if (!validated.ok) return { error: validated.error };

  try {
    return await updateDeck(input.id, input.editToken, validated.data);
  } catch {
    return { error: "Saving failed — try again." };
  }
}
