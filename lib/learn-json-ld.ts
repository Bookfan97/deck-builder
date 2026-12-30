import type { LearnGameContent, Lesson } from "@/content/learn/types";

// Article + BreadcrumbList for the Learn pages. HowTo and FAQ markup is left
// out on purpose: Google no longer shows rich results for either here.

interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(base: string, crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${base}${c.path}`,
    })),
  };
}

export function lessonArticleJsonLd(
  base: string,
  game: LearnGameContent,
  lesson: Lesson,
) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${lesson.title} — ${game.name}`,
    description: lesson.summary,
    dateModified: game.lastReviewed,
    mainEntityOfPage: `${base}/learn/${game.game}/${lesson.slug}`,
    isPartOf: `${base}/learn/${game.game}`,
    inLanguage: "en",
  };
}
