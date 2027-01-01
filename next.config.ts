import type { NextConfig } from "next";
import { CARD_IMAGE_HOSTS } from "./lib/card-image-url";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // The optimizer's upstream fetch uses Node's default User-Agent, which
    // Scryfall's image CDN rejects with 400 — serve the originals instead.
    unoptimized: true,
    remotePatterns: CARD_IMAGE_HOSTS.map((hostname) => ({
      protocol: "https" as const,
      hostname,
    })),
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
