import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getDeck } from "@/lib/decks";
import { billingConfig } from "@/lib/billing/checkout";
import { getEntitlement, isPro } from "@/lib/billing/entitlement";
import { isDeckOwner, listVersions } from "@/lib/history";
import { restoreVersionAction } from "./actions";

export const metadata: Metadata = { title: "Deck history" };

// Reads the session and the database per request.
export const instant = false;

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ restored?: string }>;

const MESSAGES: Record<string, { text: string; bad?: boolean }> = {
  ok: { text: "Version restored. The version it replaced is in the list below." },
  denied: { text: "You can't restore versions of this deck.", bad: true },
  missing: { text: "That version no longer exists.", bad: true },
  error: { text: "Restoring failed. Try again.", bad: true },
};

async function currentUserId(): Promise<string | null> {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null;
  try {
    return (await auth()).userId;
  } catch {
    return null;
  }
}

export default async function DeckHistoryPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  // Dormant without billing: the route does not exist (AC-5).
  if (!billingConfig()) notFound();

  const { id } = await params;
  const { restored } = await searchParams;
  const deck = await getDeck(id).catch(() => null);
  const userId = await currentUserId();
  // Anyone but the signed-in owner gets the same not found as a missing deck,
  // so the page never confirms that a deck exists (AC-4).
  if (!deck || !isDeckOwner(deck.ownerId, userId)) notFound();

  let pro = false;
  try {
    pro = isPro(await getEntitlement(userId!));
  } catch {
    pro = false;
  }

  if (!pro) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-2 text-2xl font-semibold">Deck history</h1>
        <p className="text-muted-foreground mb-4 text-sm">
          Version history is a Pro feature. Your earlier versions are kept and come back when you
          have Pro again.
        </p>
        <Link href="/pro" className="text-sm underline">
          See Pro
        </Link>
      </div>
    );
  }

  const versions = await listVersions(deck.id);
  const message = restored ? MESSAGES[restored] ?? MESSAGES.error : undefined;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h1 className="truncate text-2xl font-semibold" title={deck.name}>
          History: {deck.name}
        </h1>
        <div className="flex shrink-0 items-baseline gap-4">
          {versions.length >= 2 && (
            <Link href={`/decks/${deck.id}/history/diff`} className="text-sm underline">
              Compare versions
            </Link>
          )}
          <Link href={`/decks/${deck.id}`} className="text-sm underline">
            Back to deck
          </Link>
        </div>
      </div>
      <p className="text-muted-foreground mb-4 text-sm">
        Each edit keeps the version it replaced. The last 30 are kept.
      </p>
      {message && (
        <p
          role="status"
          className={`mb-4 text-sm ${message.bad ? "text-destructive" : "text-success"}`}
        >
          {message.text}
        </p>
      )}
      {versions.length === 0 ? (
        <p className="text-muted-foreground text-sm">No earlier versions yet. Edit the deck to create one.</p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {versions.map((v) => (
            <li key={v.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <div className="min-w-0">
                <div className="truncate font-medium">{v.name}</div>
                <div className="text-muted-foreground tabular-nums">
                  {v.createdAt.toLocaleString("en-US", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" })} UTC · {v.cardCount} card
                  {v.cardCount === 1 ? "" : "s"}
                </div>
              </div>
              <form action={restoreVersionAction}>
                <input type="hidden" name="deckId" value={deck.id} />
                <input type="hidden" name="versionId" value={v.id} />
                <button type="submit" className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
                  Restore
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
