import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // The optimizer's upstream fetch uses Node's default User-Agent, which
    // Scryfall's image CDN rejects with 400 — serve the originals instead.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "cards.scryfall.io" },
      { protocol: "https", hostname: "api.scryfall.com" },
      { protocol: "https", hostname: "images.pokemontcg.io" },
      // pokemontcg.io's own data serves some printings (Judge, POR) from
      // this host; images.pokemontcg.io 404s those set ids.
      { protocol: "https", hostname: "images.scrydex.com" },
      // TCGdex card images (ADR 0003 card source); stored decks keep the
      // old hosts above as well.
      { protocol: "https", hostname: "assets.tcgdex.net" },
    ],
  },
  turbopack: {
    // Explicit workspace root: without it Turbopack walks up for lockfiles,
    // finds the stray package-lock.json in $HOME, and can panic with
    // "unable to start FSEvent stream" while watching that whole tree.
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
