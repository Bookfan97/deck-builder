"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { decks } from "@/db/schema";
import { validateDeck } from "@/lib/validation";
import { canPublish } from "@/lib/publish";
import { aj } from "@/lib/arcjet";
import { request, slidingWindow } from "@arcjet/next";

// Same 30 req/10s per-IP budget as the API routes — publish/claim/withdraw
// are form actions, so Arcjet reads the underlying request via request().
const protect = aj.withRule(slidingWindow({ mode: "LIVE", interval: 10, max: 30 }));

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const back = (id: string, token: string, status: string) =>
  `/decks/${id}?edit=${encodeURIComponent(token)}&pub=${status}`;

async function currentUserId(): Promise<string | null> {
  try {
    const a = await auth();
    return a.userId;
  } catch {
    return null;
  }
}

async function limited(): Promise<boolean> {
  const decision = await protect.protect(await request());
  if (decision.isErrored()) console.error("Arcjet:", decision.reason.message);
  return decision.isDenied();
}

// ADR 0002: publish needs edit link + sign in + owner null or self; the
// validation gate runs here, server side, and fails closed on engine errors.
export async function publishDeckAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const editToken = String(formData.get("editToken") ?? "");
  if (!UUID_RE.test(id) || !UUID_RE.test(editToken)) {
    redirect(back(id, editToken, "error"));
  }
  if (await limited()) redirect(back(id, editToken, "ratelimited"));

  const userId = await currentUserId();
  if (!userId) redirect(back(id, editToken, "signin"));

  const [row] = await getDb()
    .select()
    .from(decks)
    .where(eq(decks.id, id))
    .limit(1);
  if (!row || row.editToken !== editToken) redirect(back(id, editToken, "error"));
  if (!canPublish(row.ownerId, userId)) redirect(back(id, editToken, "owned"));

  let issues;
  try {
    issues = validateDeck(
      row.game as "mtg" | "pokemon",
      row.cards as never,
      row.format,
    );
  } catch {
    redirect(back(id, editToken, "error")); // fail closed: engine error refuses publish
  }
  if (issues.length > 0) redirect(back(id, editToken, "illegal"));

  const [updated] = await getDb()
    .update(decks)
    .set({ publishedAt: new Date(), ownerId: row.ownerId ?? userId })
    .where(
      and(
        eq(decks.id, id),
        eq(decks.editToken, editToken),
        row.ownerId === null ? undefined : eq(decks.ownerId, row.ownerId),
      ),
    )
    .returning({ id: decks.id });

  revalidatePath(`/decks/${id}`);
  revalidatePath("/decks/community");
  redirect(updated ? back(id, editToken, "ok") : back(id, editToken, "owned"));
}

export async function unpublishDeckAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const editToken = String(formData.get("editToken") ?? "");
  if (!UUID_RE.test(id) || !UUID_RE.test(editToken)) {
    redirect(back(id, editToken, "error"));
  }
  if (await limited()) redirect(back(id, editToken, "ratelimited"));

  const [row] = await getDb()
    .update(decks)
    .set({ publishedAt: null })
    .where(and(eq(decks.id, id), eq(decks.editToken, editToken)))
    .returning({ id: decks.id });

  revalidatePath(`/decks/${id}`);
  revalidatePath("/decks/community");
  redirect(row ? back(id, editToken, "unpub") : back(id, editToken, "error"));
}

export async function deleteDeckAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const editToken = String(formData.get("editToken") ?? "");
  if (!UUID_RE.test(id) || !UUID_RE.test(editToken)) {
    redirect(back(id, editToken, "error"));
  }
  if (await limited()) redirect(back(id, editToken, "ratelimited"));

  const [row] = await getDb()
    .delete(decks)
    .where(and(eq(decks.id, id), eq(decks.editToken, editToken)))
    .returning({ id: decks.id });

  revalidatePath("/decks/community");
  redirect(row ? "/" : back(id, editToken, "error"));
}
