import Link from "next/link";

export default function Home() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-4 py-16">
      <h1 className="text-3xl font-semibold">Deck Builder</h1>
      <p className="text-muted-foreground">
        Build and validate trading card decks for Magic: The Gathering and
        Pokémon.
      </p>
      <div className="flex gap-4">
        <Link
          href="/decks/new"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Build a Deck
        </Link>
        <Link
          href="/cards"
          className="rounded-md border px-4 py-2 text-sm font-medium"
        >
          Browse Cards
        </Link>
      </div>
    </div>
  );
}
