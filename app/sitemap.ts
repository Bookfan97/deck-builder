import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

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
    { url: `${base}/affiliate-disclosure`, priority: 0.2 },
  ];
}
