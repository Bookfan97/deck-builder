import { describe, it, expect, afterEach } from "vitest";
import sitemap from "@/app/sitemap";

afterEach(() => {
  delete process.env.NEXT_PUBLIC_SITE_URL;
  delete process.env.VERCEL_URL;
});

describe("sitemap", () => {
  it("lists the gallery route alongside the core pages (covers AC-1)", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://deck.example";
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toContain("https://deck.example/decks/gallery");
    expect(urls).toContain("https://deck.example");
    expect(urls).toContain("https://deck.example/cards");
    expect(urls).toContain("https://deck.example/decks/new");
  });

  it("prefers NEXT_PUBLIC_SITE_URL over the Vercel preview host", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://deck.example";
    process.env.VERCEL_URL = "deck-git-abc.vercel.app";
    const [first] = sitemap();
    expect(first.url).toBe("https://deck.example");
  });

  it("falls back to the Vercel URL when no site URL is set", () => {
    process.env.VERCEL_URL = "deck-git-abc.vercel.app";
    const [first] = sitemap();
    expect(first.url).toBe("https://deck-git-abc.vercel.app");
  });
});
