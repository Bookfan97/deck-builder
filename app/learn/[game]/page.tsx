import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findLearnGame, learnGames } from "@/content/learn";
import { findGalleryDeck } from "@/content/gallery";
import { jsonLdHtml } from "@/lib/json-ld";
import { siteUrl } from "@/lib/site-url";
import { breadcrumbJsonLd } from "@/lib/learn-json-ld";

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
    title: `Learn ${content.name} — Deck Builder`,
    description: content.tagline,
  };
}

export default async function LearnGamePage({
  params,
}: {
  params: Promise<{ game: string }>;
}) {
  const { game } = await params;
  const content = findLearnGame(game);
  if (!content) notFound();

  const starters = content.starterSlugs
    .map((slug) => findGalleryDeck(slug))
    .filter((d) => d !== undefined);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
        <Link href="/learn" className="underline-offset-4 hover:underline">
          Learn
        </Link>{" "}
        / {content.name}
      </nav>
      <h1 className="text-2xl font-semibold">Learn {content.name}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{content.tagline}</p>

      <section aria-labelledby="lessons" className="mt-8">
        <h2 id="lessons" className="text-lg font-medium">
          Lessons
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          {content.lessons.map((l) => (
            <li key={l.slug}>
              <Link
                href={`/learn/${content.game}/${l.slug}`}
                className="underline-offset-4 hover:underline"
              >
                {l.title}
              </Link>
              <span className="block text-sm text-muted-foreground">
                {l.summary}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="starters" className="mt-8">
        <h2 id="starters" className="text-lg font-medium">
          Starter decks
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {starters.map((d) => (
            <li key={d.slug} className="rounded-md border p-4">
              <h3 className="font-medium">{d.name}</h3>
              <p className="text-xs text-muted-foreground">{d.archetype}</p>
              <p className="mt-2 text-sm">{d.blurb}</p>
              <Link
                href={`/decks/new?gallery=${encodeURIComponent(d.slug)}`}
                className="mt-3 inline-block text-sm underline underline-offset-4"
              >
                Open in the builder
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">
          See all curated decks in the{" "}
          <Link href="/decks/gallery" className="underline underline-offset-4">
            gallery
          </Link>
          .
        </p>
      </section>

      <p className="mt-8 text-sm">
        <Link
          href={`/learn/${content.game}/glossary`}
          className="underline underline-offset-4"
        >
          Glossary and printable cheat sheet
        </Link>
      </p>

      <section aria-labelledby="official" className="mt-8">
        <h2 id="official" className="text-lg font-medium">
          Official resources
        </h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
          {content.officialLinks.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                rel="noopener noreferrer"
                target="_blank"
                className="underline underline-offset-4"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs text-muted-foreground">
          Last reviewed {content.lastReviewed}. Unofficial fan content, not
          approved or endorsed by Wizards of the Coast or The Pokémon Company.
        </p>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml(
            breadcrumbJsonLd(siteUrl(), [
              { name: "Learn", path: "/learn" },
              { name: content.name, path: `/learn/${content.game}` },
            ]),
          ),
        }}
      />
    </div>
  );
}
