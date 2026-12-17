"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { saveDeck, updateDeck, claimDeck, validateDeckInput } from "@/lib/decks";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// auth() throws when Clerk keys/middleware aren't installed — treat that
// the same as signed-out so the app works fully unauthenticated.
async function currentUserId(): Promise<string | null> {
  try {
    const a = await auth();
    return a.userId;
  } catch {
    return null;
  }
}

export type SaveDeckResult = { id: string; editToken: string } | { error: string };

export async function saveDeckAction(input: unknown): Promise<SaveDeckResult> {
  const validated = validateDeckInput(input);
  if (!validated.ok) return { error: validated.error };

  try {
    const { id, editToken } = await saveDeck(
      validated.data,
      await currentUserId(),
    );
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

// Form action for "Save to my decks" on the deck view. Redirects back with
// a ?claim= status so the result renders without client JS.
export async function claimDeckAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const editToken = String(formData.get("editToken") ?? "");
  const back = `/decks/${id}?edit=${encodeURIComponent(editToken)}`;

  if (!UUID_RE.test(id) || !UUID_RE.test(editToken)) {
    redirect(`${back}&claim=error`);
  }

  const userId = await currentUserId();
  if (!userId) {
    redirect(`${back}&claim=signin`);
  }

  const result = await claimDeck(id, editToken, userId!).catch(() => ({
    error: "This deck can't be claimed — invalid link or owned by another account.",
  }));

  revalidatePath(`/decks/${id}`);
  redirect("ok" in result ? `${back}&claim=ok` : `${back}&claim=error`);
}
