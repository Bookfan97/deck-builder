import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start gap-4 px-4 py-16">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground">
        That page doesn’t exist — the deck or card may have been removed.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Back home
        </Link>
        <Link href="/decks/new" className="text-sm text-primary underline-offset-4 hover:underline">
          Build a deck
        </Link>
        <Link
          href="/decks/gallery"
          className="text-sm text-primary underline-offset-4 hover:underline"
        >
          Pre-built decks
        </Link>
        <Link
          href="/decks/community"
          className="text-sm text-primary underline-offset-4 hover:underline"
        >
          Community decks
        </Link>
        <Link href="/cards" className="text-sm text-primary underline-offset-4 hover:underline">
          Search cards
        </Link>
      </div>
    </div>
  );
}
