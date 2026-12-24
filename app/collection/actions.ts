"use server";
import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { collectionEnabledFor } from "@/lib/billing/collection";
import { importCollection, validateCollectionRows } from "@/lib/collection/collection";

// auth() throws when Clerk keys/middleware aren't installed — treat that
// the same as signed-out (same pattern as the deck save action).
async function currentUserId(): Promise<string | null> {
  try {
    return (await auth()).userId;
  } catch {
    return null;
  }
}
/** `upgrade` links the message to /pro (collection is born inside Pro). */
export type ImportCollectionResult =
  | { ok: true; imported: number }
  | { error: string; upgrade?: true };

export async function importCollectionAction(input: unknown): Promise<ImportCollectionResult> {
  const userId = await currentUserId();
  if (!userId) return { error: "Sign in to keep a collection." };
  // Fail-closed Pro gate before any DB work — collection is born inside Pro
  // (strategy §4), so free accounts are rejected at the action, not the UI.
  if (!(await collectionEnabledFor(userId))) {
    return { error: "Collection tracking is a Pro feature.", upgrade: true };
  }
  // The client parse is a preview only; this is the trust boundary.
  const validated = validateCollectionRows(input);
  if (!validated.ok) return { error: validated.error };
  try {
    const imported = await importCollection(userId, validated.data);
    revalidatePath("/collection");
    return { ok: true, imported };
  } catch (err) {
    console.error("[collection] import failed", err);
    return { error: "Import failed — try again." };
  }
}
