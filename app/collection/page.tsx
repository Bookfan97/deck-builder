import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { billingConfig } from "@/lib/billing/checkout";
import { collectionEnabledFor } from "@/lib/billing/collection";
import { listCollection, COLLECTION_PAGE_SIZE } from "@/lib/collection/collection";
import { CollectionImport } from "@/components/collection-import";

export const metadata: Metadata = { title: "My collection" };
// Reads the session and the database per request (same as the history page).
export const instant = false;

async function currentUserId(): Promise<string | null> {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null;
  try {
    return (await auth()).userId;
  } catch {
    return null;
  }
}

type SearchParams = Promise<{ page?: string }>;

export default async function CollectionPage({ searchParams }: { searchParams: SearchParams }) {
  // Per-request rendering: the gate decision (billing env + entitlement)
  // must never be baked into a static prerender. connection() stops the
  // prerender here — auth() alone could be swallowed by its try/catch.
  await connection();
  // Dormant without billing: the route does not exist (ADR 0004 pattern,
  // same as deck history).
  if (!billingConfig()) notFound();
  const userId = await currentUserId();
  // Born inside Pro: signed-out and free accounts get the prompt, never rows.
  if (!userId || !(await collectionEnabledFor(userId))) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-2 text-2xl font-semibold">My collection</h1>
        <p className="mb-4 text-sm text-muted-foreground">
          Collection tracking is a Pro feature: import a CSV of the cards you own and keep your
          inventory in one place.
        </p>
        <Link href="/pro" className="text-sm underline">
          See Pro
        </Link>
      </div>
    );
  }
  const { page } = await searchParams;
  const pageNum = Math.max(1, Number.parseInt(page ?? "1", 10) || 1);
  const offset = (pageNum - 1) * COLLECTION_PAGE_SIZE;
  let data: Awaited<ReturnType<typeof listCollection>>;
  try {
    data = await listCollection(userId, offset);
  } catch (err) {
    // An outage must read as an error, never as an empty collection.
    console.error("[collection] list failed", err);
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-2 text-2xl font-semibold">My collection</h1>
        <p className="text-sm text-destructive" role="alert">
          Couldn&apos;t load your collection — try again.
        </p>
      </div>
    );
  }
  const { rows, total } = data;
  const hasPrev = pageNum > 1;
  const hasNext = offset + rows.length < total;
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-semibold">My collection</h1>
      <p className="mb-4 text-sm text-muted-foreground">
        Cards you own, imported from a collection CSV.
      </p>
      <CollectionImport />
      <div className="mt-6">
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-medium">Owned cards</h2>
          <span className="text-xs tabular-nums text-muted-foreground">
            {total} distinct card{total === 1 ? "" : "s"}
          </span>
        </div>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground" role="status">
            {total === 0
              ? "No cards yet — paste a collection CSV above to import."
              : "No cards on this page."}
          </p>
        ) : (
          <ul className="divide-y rounded-lg border">
            {rows.map((r) => (
              <li
                key={`${r.name}\u0000${r.setCode}\u0000${r.collectorNumber}`}
                className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  <div className="truncate font-medium" title={r.name}>
                    {r.name}
                  </div>
                  {(r.setCode || r.collectorNumber) && (
                    <div className="truncate text-xs text-muted-foreground">
                      {[r.setCode.toUpperCase(), r.collectorNumber].filter(Boolean).join(" · ")}
                    </div>
                  )}
                </div>
                <span className="shrink-0 tabular-nums">×{r.quantity}</span>
              </li>
            ))}
          </ul>
        )}
        {(hasPrev || hasNext) && (
          <nav className="mt-3 flex items-center justify-between text-sm" aria-label="Collection pages">
            {hasPrev ? (
              <Link href={`/collection?page=${pageNum - 1}`} className="underline underline-offset-4">
                Previous
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
            <span className="tabular-nums text-muted-foreground">Page {pageNum}</span>
            {hasNext ? (
              <Link href={`/collection?page=${pageNum + 1}`} className="underline underline-offset-4">
                Next
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
