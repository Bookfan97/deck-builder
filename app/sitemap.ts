import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";
import { learnGames } from "@/content/learn";

// lastModified is omitted on purpose: these are dynamic pages with no
// reliable per-page change date, and a render-time stamp on every URL teaches
// crawlers to ignore the field.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    { url: base, priority: 1 },
    { url: `${base}/cards`, priority: 0.9 },
    { url: `${base}/decks/gallery`, priority: 0.9 },
    { url: `${base}/decks/community`, priority: 0.9 },
    { url: `${base}/decks/new`, priority: 0.8 },
    { url: `${base}/learn`, priority: 0.8 },
    ...learnGames.flatMap((g) => [
      { url: `${base}/learn/${g.game}`, priority: 0.7 },
      { url: `${base}/learn/${g.game}/glossary`, priority: 0.5 },
      ...g.lessons.map((l) => ({
        url: `${base}/learn/${g.game}/${l.slug}`,
        priority: 0.6,
      })),
    ]),
    { url: `${base}/affiliate-disclosure`, priority: 0.2 },
    { url: `${base}/privacy`, priority: 0.2 },
    { url: `${base}/terms`, priority: 0.2 },
    { url: `${base}/refund`, priority: 0.2 },
  ];
}
