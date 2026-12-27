import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import { Skeleton } from "@/components/ui/skeleton";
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
  // Dormant without billing: the route does not exist (ADR 0004 pattern,
  // same as deck history). Checked before the first await: notFound() found
  // after streaming starts keeps HTTP 200 (soft 404), which breaks the
  // dormant contract test against `next start`.
  if (!billingConfig()) notFound();
  // Per-request rendering: auth and the database must never be baked into a
  // static prerender. connection() stops the prerender here — auth() alone
  // could be swallowed by its try/catch.
  await connection();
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
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-semibold">My collection</h1>
      <p className="mb-4 text-sm text-muted-foreground">
        Cards you own, imported from a collection CSV.
      </p>
      <CollectionImport />
      {/* Post-gate stream: the gates above must resolve before any flush, or
          the dormant-route 404 becomes a streamed 200 (NDA-319). */}
      <Suspense
        fallback={
          <div className="mt-6 space-y-2">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        }
      >
        <OwnedCards userId={userId} pageNum={pageNum} offset={offset} />
      </Suspense>
    </div>
  );
}

async function OwnedCards({
  userId,
  pageNum,
  offset,
}: {
  userId: string;
  pageNum: number;
  offset: number;
}) {
  let data: Awaited<ReturnType<typeof listCollection>>;
  try {
    data = await listCollection(userId, offset);
  } catch (err) {
    // An outage must read as an error, never as an empty collection.
    console.error("[collection] list failed", err);
    return (
      <ErrorState message="Couldn't load your collection." className="mt-6">
        <a
          className="ml-2 font-medium underline underline-offset-4"
          href={`/collection?page=${pageNum}`}
        >
          Try again
        </a>
      </ErrorState>
    );
  }
  const { rows, total } = data;
  const hasPrev = pageNum > 1;
  const hasNext = offset + rows.length < total;
  return (
      <div className="mt-6">
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-medium">Owned cards</h2>
          <span className="text-xs tabular-nums text-muted-foreground">
            {total} distinct card{total === 1 ? "" : "s"}
          </span>
        </div>
        {rows.length === 0 ? (
          <EmptyState
            message={
              total === 0
                ? "No cards yet — paste a collection CSV above to import."
                : "No cards on this page."
            }
          />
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
  );
}
