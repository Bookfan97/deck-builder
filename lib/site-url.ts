// Single source of truth for the public origin used by robots.txt, the
// sitemap and metadataBase (canonicals). Never derives from VERCEL_URL: that
// is a per-deployment host behind Vercel deployment protection, so crawlers
// would be pointed at a sign-in wall.
export const PRODUCTION_SITE_URL = "https://decklint.com";

export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (process.env.NODE_ENV === "production") return PRODUCTION_SITE_URL;
  return "http://localhost:3000";
}
