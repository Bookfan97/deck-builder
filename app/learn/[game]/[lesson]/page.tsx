import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findLesson, learnGames } from "@/content/learn";
import { LessonQuiz } from "@/components/lesson-quiz";
import { jsonLdHtml } from "@/lib/json-ld";
import { siteUrl } from "@/lib/site-url";
import { breadcrumbJsonLd, lessonArticleJsonLd } from "@/lib/learn-json-ld";

export function generateStaticParams() {
  return learnGames.flatMap((g) =>
    g.lessons.map((l) => ({ game: g.game, lesson: l.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ game: string; lesson: string }>;
}): Promise<Metadata> {
  const { game, lesson } = await params;
  const found = findLesson(game, lesson);
  if (!found) return {};
  return {
    title: `${found.lesson.title} — ${found.content.name} — Deck Builder`,
    description: found.lesson.summary,
  };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ game: string; lesson: string }>;
}) {
  const { game, lesson } = await params;
  const found = findLesson(game, lesson);
  if (!found) notFound();
  const { content, lesson: l, index } = found;
  const prev = content.lessons[index - 1];
  const next = content.lessons[index + 1];
  const base = siteUrl();
  const ld = [
    lessonArticleJsonLd(base, content, l),
    breadcrumbJsonLd(base, [
      { name: "Learn", path: "/learn" },
      { name: content.name, path: `/learn/${content.game}` },
      { name: l.title, path: `/learn/${content.game}/${l.slug}` },
    ]),
  ];

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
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
      <p className="text-xs text-muted-foreground">
        Lesson {index + 1} of {content.lessons.length}
      </p>
      <h1 className="text-2xl font-semibold">{l.title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{l.summary}</p>

      {l.sections.map((s) => (
        <section key={s.heading} className="mt-6">
          <h2 className="text-lg font-medium">{s.heading}</h2>
          {s.body.map((p) => (
            <p key={p} className="mt-2">
              {p}
            </p>
          ))}
          {s.bullets && (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {s.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
        </section>
      ))}

      {l.watchOut && (
        <aside className="mt-6 rounded-md border p-4" aria-label="Watch out">
          <h2 className="text-sm font-medium">Watch out</h2>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
            {l.watchOut.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </aside>
      )}

      {l.quiz && <LessonQuiz quiz={l.quiz} />}

      <nav
        aria-label="Lesson navigation"
        className="mt-8 flex justify-between text-sm"
      >
        {prev ? (
          <Link
            href={`/learn/${content.game}/${prev.slug}`}
            className="underline underline-offset-4"
          >
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/learn/${content.game}/${next.slug}`}
            className="underline underline-offset-4"
          >
            {next.title} →
          </Link>
        ) : (
          <Link
            href={`/learn/${content.game}`}
            className="underline underline-offset-4"
          >
            Back to starter decks →
          </Link>
        )}
      </nav>
      <p className="mt-8 text-xs text-muted-foreground">
        Unofficial fan content, not approved or endorsed by Wizards of the Coast
        or The Pokémon Company. Reviewed {content.lastReviewed}.
      </p>
      {ld.map((d) => (
        <script
          key={d["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdHtml(d) }}
        />
      ))}
    </article>
  );
}
