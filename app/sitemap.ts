import type { MetadataRoute } from "next";

// Absolute base URL: production domain via env, Vercel preview URLs
// automatically, localhost as the last resort (dev only).
function baseUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export default function sitemap(): MetadataRoute.Sitemap {
  const base = baseUrl();
  const now = new Date();
  return [
    { url: base, lastModified: now, priority: 1 },
    { url: `${base}/cards`, lastModified: now, priority: 0.9 },
    { url: `${base}/decks/gallery`, lastModified: now, priority: 0.9 },
    { url: `${base}/decks/community`, lastModified: now, priority: 0.9 },
    { url: `${base}/decks/new`, lastModified: now, priority: 0.8 },
    { url: `${base}/affiliate-disclosure`, lastModified: now, priority: 0.2 },
  ];
}
