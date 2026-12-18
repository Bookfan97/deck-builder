import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { listDecksByOwner } from "@/lib/decks";

type SearchParams = Promise<{ claim?: string }>;

// auth() is request-bound; without Clerk keys this page shows a setup hint
// instead (middleware only guards the route when keys exist).
export const instant = false;

const CLAIM_MESSAGES: Record<string, { text: string; bad?: boolean }> = {
  ok: { text: "Saved to your decks ✓" },
  error: { text: "This deck couldn't be claimed — invalid link or owned by another account.", bad: true },
  signin: { text: "Sign in first, then claim this deck.", bad: true },
};

export default async function MyDecksPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { claim } = await searchParams;

  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-4 text-2xl font-semibold">My decks</h1>
        <p className="text-muted-foreground text-sm">
          Accounts aren&apos;t set up yet — set{" "}
          <code className="rounded bg-muted px-1">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code>{" "}
          and <code className="rounded bg-muted px-1">CLERK_SECRET_KEY</code> to
          enable sign-in. Decks keep working via share links in the meantime.
        </p>
      </div>
    );
  }

  // Resource-based auth (the replacement for Clerk's deprecated path
  // matchers): proxy.ts only provides auth context when keys exist, and
  // this page decides — signed-out users go home before any deck data loads.
  const { userId } = await auth();
  if (!userId) redirect("/");

  const myDecks = await listDecksByOwner(userId);
  const message = claim ? CLAIM_MESSAGES[claim] : undefined;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-semibold">My decks</h1>

      {message && (
        <p
          className={`mb-4 text-sm ${message.bad ? "text-destructive" : "text-success"}`}
          role="status"
        >
          {message.text}
        </p>
      )}

      {myDecks.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          You haven&apos;t saved a deck to your account yet. Build one, save it,
          then use “Save to my decks” on its share page.
        </p>
      ) : (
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
      )}
    </div>
  );
}
