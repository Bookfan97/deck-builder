import { Breadcrumbs } from "@/components/breadcrumbs";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { EmptyState } from "@/components/ui/feedback";
import { getDeck } from "@/lib/decks";
import { VersionsList } from "./versions-list";
import { billingConfig } from "@/lib/billing/checkout";
import { getEntitlement, isPro } from "@/lib/billing/entitlement";
import { isDeckOwner, listVersions } from "@/lib/history";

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
  // Dormant without billing: the route does not exist (AC-5). No Suspense on
  // this route: the [id] segment's metadata phase would prerender a 200 shell
  // ahead of this gate (fork blocking-prerender-metadata), so the versions
  // render inline without a stream.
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
      <Breadcrumbs
        trail={[
          { href: "/decks", label: "My decks" },
          { href: `/decks/${deck.id}`, label: deck.name },
        ]}
      />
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
        </div>
      </div>
      <p className="text-muted-foreground mb-4 text-sm">
        Each edit keeps the version it replaced. The last 30 are kept.
      </p>
      {message && (
        <p
          role={message.bad ? "alert" : "status"}
          className={`mb-4 text-sm ${message.bad ? "text-destructive" : "text-success"}`}
        >
          {message.text}
        </p>
      )}
      {versions.length === 0 ? (
        <EmptyState message="No earlier versions yet. Edit the deck to create one." />
      ) : (
        <VersionsList versions={versions} deckId={deck.id} />
      )}
    </div>
  );
}
