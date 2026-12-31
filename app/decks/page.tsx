import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { listDecksByOwner, DECK_LIST_LIMIT } from "@/lib/decks";

type SearchParams = Promise<{ claim?: string; q?: string }>;

export const metadata: Metadata = {
  title: "My decks — Decklint",
};

// auth() is request-bound; without Clerk keys this page shows a setup hint
// instead (middleware only guards the route when keys exist).
export const instant = false;

const CLAIM_MESSAGES: Record<string, { text: string; bad?: boolean }> = {
  ok: { text: "Saved to your decks" },
  error: { text: "This deck couldn't be claimed — open a fresh share link, or sign in to the account that owns the deck.", bad: true },
  signin: { text: "Sign in first, then claim this deck.", bad: true },
};

export default async function MyDecksPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // Per-request rendering: owner decks must never bake into a prerender
  // (same pattern as the collection page).
  await connection();
  const { claim, q: rawQ } = await searchParams;
  const q = rawQ?.trim() || undefined;

  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-4 text-2xl font-semibold">My decks</h1>
        <p className="text-muted-foreground text-sm">
          Accounts aren&apos;t set up yet — set{" "}
          <code className="rounded bg-muted px-1 text-foreground">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code>{" "}
          and <code className="rounded bg-muted px-1 text-foreground">CLERK_SECRET_KEY</code> to
          enable sign-in. Decks keep working via share links in the meantime.
        </p>
      </div>
    );
  }

  // Resource-based auth (the replacement for Clerk's deprecated path
  // matchers): proxy.ts only provides auth context when keys exist, and
  // this page decides — signed-out visitors get an explanation instead of a
  // silent redirect home (NDA-391).
  const { userId } = await auth();
  if (!userId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-4 text-2xl font-semibold">My decks</h1>
        <p className="text-muted-foreground text-sm">
          Sign in with the button in the header to see decks saved to your
          account. Nothing is lost meanwhile — share links keep working signed
          out, and a deck saved signed out can be claimed from its share page.
        </p>
      </div>
    );
  }

  const message = claim ? CLAIM_MESSAGES[claim] : undefined;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-semibold">My decks</h1>

      {message && (
        <p
          className={`mb-4 text-sm ${message.bad ? "text-destructive" : "text-success"}`}
          role={message.bad ? "alert" : "status"}
        >
          {message.text}
        </p>
      )}

      <form
        action="/decks"
        method="get"
        className="mb-4 flex items-center gap-2"
      >
        <label htmlFor="my-decks-q" className="sr-only">
          Search your decks
        </label>
        <input
          id="my-decks-q"
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search my decks…"
          className="rounded-md border px-3 py-1.5 text-base sm:text-sm"
        />
        <button
          type="submit"
          className={buttonVariants({ variant: "outline" })}
        >
          Search
        </button>
      </form>

      {/* Skeleton lives in-page, not in a segment loading.tsx: a loading
          file at this segment would stream a 200 shell for every descendant
          (/decks/[id], history, edit) ahead of their notFound gates. */}
      <Suspense
        fallback={
          <div className="space-y-2">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        }
      >
        <DecksList userId={userId} q={q} />
      </Suspense>
    </div>
  );
}

async function DecksList({ userId, q }: { userId: string; q?: string }) {
  let myDecks;
  try {
    myDecks = await listDecksByOwner(userId, q);
  } catch (error) {
    // Fall to an in-page state, not the root boundary (NDA-389).
    console.error("decks: listDecksByOwner failed", error);
    return (
      <ErrorState message="Couldn't load your decks — refresh the page to try again." />
    );
  }
  if (myDecks.length === 0) {
    return (
      <EmptyState
        message={
          q ? `No decks match “${q}”.` : "You haven't saved a deck to your account yet. "
        }
      >
        {!q && (
          <>
            <Link
              href="/decks/new"
              className="text-primary underline underline-offset-4"
            >
              Build one
            </Link>
            , save it, then use “Save to my decks” on its share page.
          </>
        )}
      </EmptyState>
    );
  }
  return (
    <>
      <ul className="divide-y rounded-lg border">
        {myDecks.map((deck) => (
          <li key={deck.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0">
              <Link
                href={`/decks/${deck.id}?edit=${deck.editToken}`}
                className="block truncate text-sm font-medium hover:underline"
              >
                {deck.name}
              </Link>
              <span className="block truncate text-xs text-muted-foreground">
                {deck.cardCount} cards · {deck.game === "mtg" ? "Magic" : "Pokémon"} ·{" "}
                {deck.format.charAt(0).toUpperCase() + deck.format.slice(1)}
              </span>
            </span>
            <Link
              href={`/decks/${deck.id}`}
              className="shrink-0 text-xs text-primary underline-offset-4 hover:underline"
            >
              Share view
            </Link>
          </li>
        ))}
      </ul>
      {myDecks.length >= DECK_LIST_LIMIT && (
        <p className="mt-3 text-xs text-muted-foreground">
          Showing your {DECK_LIST_LIMIT} most recent decks — use search to find
          others.
        </p>
      )}
    </>
  );
}
