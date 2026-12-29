import type { Metadata } from "next";
import Link from "next/link";
import { learnGames } from "@/content/learn";

export const metadata: Metadata = {
  title: "Learn to play — Deck Builder",
  description:
    "Free beginner guides to Magic: The Gathering and the Pokémon TCG, with starter decks you can copy straight into the builder.",
};

export default function LearnIndexPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Learn to play</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Short lessons, free for everyone. Pick a game to start.
        </p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">
        {learnGames.map((g) => (
          <li key={g.game} className="rounded-md border p-4">
            <h2 className="text-lg font-medium">
              <Link
                href={`/learn/${g.game}`}
                className="underline-offset-4 hover:underline"
              >
                {g.name}
              </Link>
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{g.tagline}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {g.lessons.length} lessons
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-xs text-muted-foreground">
        Unofficial fan content, not approved or endorsed by Wizards of the Coast
        or The Pokémon Company. Lessons are written in our own words; follow the
        official links on each page for the full rules.
      </p>
    </div>
  );
}
