import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findLearnGame, learnGames } from "@/content/learn";

export function generateStaticParams() {
  return learnGames.map((g) => ({ game: g.game }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ game: string }>;
}): Promise<Metadata> {
  const { game } = await params;
  const content = findLearnGame(game);
  if (!content) return {};
  return {
    title: `${content.name} glossary and cheat sheet — Deck Builder`,
    description: `Plain-language definitions of the terms new ${content.name} players meet first. Print it for the table.`,
  };
}

export default async function GlossaryPage({
  params,
}: {
  params: Promise<{ game: string }>;
}) {
  const { game } = await params;
  const content = findLearnGame(game);
  if (!content) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-4 text-sm text-muted-foreground print:hidden"
      >
        <Link href="/learn" className="underline-offset-4 hover:underline">
          Learn
        </Link>{" "}
        /{" "}
        <Link
          href={`/learn/${content.game}`}
          className="underline-offset-4 hover:underline"
        >
          {content.name}
        </Link>
      </nav>
      <h1 className="text-2xl font-semibold">
        {content.name} glossary and cheat sheet
      </h1>
      <p className="mt-1 text-sm text-muted-foreground print:hidden">
        Use your browser&apos;s print command to keep a copy at the table.
      </p>
      <dl className="mt-6 divide-y border-y">
        {content.glossary.map((t) => (
          <div key={t.term} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
            <dt className="font-medium">{t.term}</dt>
            <dd className="text-sm">{t.meaning}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-xs text-muted-foreground">
        Unofficial fan content, not approved or endorsed by Wizards of the Coast
        or The Pokémon Company. Reviewed {content.lastReviewed}.
      </p>
    </div>
  );
}
