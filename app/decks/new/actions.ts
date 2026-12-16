"use server";

import { saveDeck, validateDeckInput } from "@/lib/decks";

export type SaveDeckResult = { id: string } | { error: string };

export async function saveDeckAction(input: unknown): Promise<SaveDeckResult> {
  const validated = validateDeckInput(input);
  if (!validated.ok) return { error: validated.error };

  try {
    const id = await saveDeck(validated.data);
    return { id };
  } catch {
    return { error: "Saving failed — try again." };
  }
}
