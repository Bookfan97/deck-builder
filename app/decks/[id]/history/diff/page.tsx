import { Breadcrumbs } from "@/components/breadcrumbs";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getDeck } from "@/lib/decks";
import { billingConfig } from "@/lib/billing/checkout";
import { historyEnabledFor } from "@/lib/billing/history";
import { getVersion, isDeckOwner, listVersions } from "@/lib/history";
import { Button } from "@/components/ui/button";
import { diffVersions, type VersionDiff } from "@/lib/diff";

export const metadata: Metadata = { title: "Compare versions" };

// Reads the session and the database per request.
export const instant = false;

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ from?: string; to?: string }>;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function currentUserId(): Promise<string | null> {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null;
  try {
    return (await auth()).userId;
  } catch {
    return null;
  }
}

function optionLabel(v: { name: string; cardCount: number; createdAt: Date }): string {
  return `${v.name} · ${v.createdAt.toLocaleString("en-US", {
    timeZone: "UTC",
    dateStyle: "medium",
    timeStyle: "short",
  })} UTC · ${v.cardCount} card${v.cardCount === 1 ? "" : "s"}`;
}

function DiffBody({ diff }: { diff: VersionDiff }) {
  if (!diff.name && !diff.format && diff.changes.length === 0) {
    return (
      <p role="status" className="text-muted-foreground text-sm">
        These two versions are identical.
      </p>
    );
  }
  return (
    <div className="space-y-4 text-sm">
      {(diff.name || diff.format) && (
        <ul className="space-y-1">
          {diff.name && (
            <li>
              Renamed: <span className="text-muted-foreground">{diff.name.from}</span> →{" "}
              <span className="font-medium">{diff.name.to}</span>
            </li>
          )}
          {diff.format && (
            <li>
              Format: <span className="text-muted-foreground">{diff.format.from}</span> →{" "}
              <span className="font-medium">{diff.format.to}</span>
            </li>
          )}
        </ul>
      )}
      {diff.changes.length > 0 && (
        <ul className="divide-y rounded-lg border">
          {diff.changes.map((c) => (
            <li key={c.id} className="flex items-baseline justify-between gap-4 px-4 py-2">
              <span className="min-w-0 truncate">{c.name}</span>
              <span className="shrink-0 tabular-nums">
                {c.kind === "added" && (
                  <span className="text-success">+{c.toCount}</span>
                )}
                {c.kind === "removed" && (
                  <span className="text-destructive">−{c.fromCount}</span>
                )}
                {c.kind === "changed" && (
                  <>
                    <span className="text-muted-foreground">{c.fromCount}</span> → {c.toCount}
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      {diff.unchanged > 0 && (
        <p className="text-muted-foreground text-xs">
          {diff.unchanged} card{diff.unchanged === 1 ? "" : "s"} unchanged
        </p>
      )}
    </div>
  );
}

export default async function DeckDiffPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  // Dormant without billing: the route does not exist (same as the history page).
  if (!billingConfig()) notFound();

  const { id } = await params;
  const { from: fromParam, to: toParam } = await searchParams;
  const deck = await getDeck(id).catch(() => null);
  const userId = await currentUserId();
  // Anyone but the signed-in owner gets not found, so the page never confirms
  // that a deck exists (AC-4).
  if (!deck || !isDeckOwner(deck.ownerId, userId)) notFound();
  // Fail-closed Pro gate (ADR 0005): free and lapsed owners get the prompt,
  // never the data path.
  if (!(await historyEnabledFor(userId!))) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-2 text-2xl font-semibold">Compare versions</h1>
        <p className="text-muted-foreground mb-4 text-sm">
          Comparing versions is a Pro feature. Your earlier versions are kept and come back when
          you have Pro again.
        </p>
        <Link href="/pro" className="text-sm underline">
          See Pro
        </Link>
      </div>
    );
  }

  const versions = await listVersions(deck.id);

  // An explicitly provided id must be a well-formed uuid or the version is
  // missing; with no selection at all, default to the two most recent versions
  // so the page shows the last change immediately.
  const resolve = (param: string | undefined, fallback: string | undefined): string | null => {
    if (param === undefined) return fallback ?? null;
    return UUID_RE.test(param) ? param : null;
  };
  const fromId = resolve(fromParam, versions[1]?.id);
  const toId = resolve(toParam, versions[0]?.id);

  let diff: VersionDiff | null = null;
  const badParam =
    (fromParam !== undefined && !fromId) || (toParam !== undefined && !toId);
  let missing = badParam;
  if (fromId && toId && fromId !== toId) {
    const [from, to] = await Promise.all([
      getVersion(deck.id, fromId).catch(() => null),
      getVersion(deck.id, toId).catch(() => null),
    ]);
    if (from && to) diff = diffVersions(from, to);
    else missing = true;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs
        trail={[
          { href: "/decks", label: "My decks" },
          { href: `/decks/${deck.id}`, label: deck.name },
          { href: `/decks/${deck.id}/history`, label: "History" },
        ]}
      />
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h1 className="truncate text-2xl font-semibold" title={deck.name}>
          Compare: {deck.name}
        </h1>
      </div>
      {versions.length < 2 ? (
        <p className="text-muted-foreground text-sm">
          At least two versions are needed to compare. Edit the deck to create one.
        </p>
      ) : (
        <>
          <form
            method="get"
            className="mb-6 flex flex-wrap items-end gap-3"
            action={`/decks/${deck.id}/history/diff`}
          >
            <label className="text-sm">
              <span className="text-muted-foreground mb-1 block">From</span>
              <select
                name="from"
                defaultValue={fromId ?? versions[1]?.id}
                className="rounded-md border px-2 py-2 text-sm"
              >
                {versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {optionLabel(v)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="text-muted-foreground mb-1 block">To</span>
              <select
                name="to"
                defaultValue={toId ?? versions[0]?.id}
                className="rounded-md border px-2 py-2 text-sm"
              >
                {versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {optionLabel(v)}
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit" size="lg">
              Compare
            </Button>
          </form>
          {missing && (
            <p role="status" className="text-destructive mb-4 text-sm">
              That version no longer exists. Choose another version above, or
              go back to history.
            </p>
          )}
          {diff && <DiffBody diff={diff} />}
          {fromId === toId && !missing && (
            <p role="status" className="text-muted-foreground text-sm">
              Pick two different versions to compare.
            </p>
          )}
        </>
      )}
    </div>
  );
}
