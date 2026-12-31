import { buttonVariants } from "@/components/ui/button";
import { restoreVersionAction } from "./actions";

// Versions list for the history page, extracted for direct unit testing.
// Rendered inline (no Suspense): the [id] segment's metadata phase would
// prerender a 200 shell ahead of the page's notFound gate otherwise.
export function VersionsList({
  versions,
  deckId,
}: {
  versions: Awaited<ReturnType<typeof import("@/lib/history").listVersions>>;
  deckId: string;
}) {
  if (versions.length === 0) return null;
  return (
    <ul className="divide-y rounded-lg border">
      {versions.map((v) => (
        <li key={v.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
          <div className="min-w-0">
            {/* Wrap, don't truncate: the full name is how you recognise a
                restore point (full-check HIGH, open since 2026-12-25). */}
            <div className="font-medium">{v.name}</div>
            <div className="text-muted-foreground tabular-nums">
              {v.createdAt.toLocaleString("en-US", {
                timeZone: "UTC",
                dateStyle: "medium",
                timeStyle: "short",
              })}{" "}
              UTC · {v.cardCount} card{v.cardCount === 1 ? "" : "s"}
            </div>
          </div>
          <form action={restoreVersionAction}>
            <input type="hidden" name="deckId" value={deckId} />
            <input type="hidden" name="versionId" value={v.id} />
            <button type="submit" className={buttonVariants({ variant: "outline" })}>
              Restore
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
