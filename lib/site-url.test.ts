import { afterEach, describe, expect, it, vi } from "vitest";
import { siteUrl } from "./site-url";
import robots from "../app/robots";
import sitemap from "../app/sitemap";

afterEach(() => vi.unstubAllEnvs());

describe("siteUrl", () => {
  it("uses the public domain in production, ignoring VERCEL_URL", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_URL", "deck-builder-abc.vercel.app");
    expect(siteUrl()).toBe("https://decklint.com");
  });

  it("honours NEXT_PUBLIC_SITE_URL and trims trailing slashes", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://decklint.com/");
    expect(siteUrl()).toBe("https://decklint.com");
  });

  it("falls back to localhost outside production", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(siteUrl()).toBe("http://localhost:3000");
  });
});

describe("crawl signals", () => {
  it("point robots and every sitemap URL at the public origin with no fake dates", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_URL", "deck-builder-abc.vercel.app");
    expect(robots().sitemap).toBe("https://decklint.com/sitemap.xml");
    for (const entry of sitemap()) {
      expect(entry.url.startsWith("https://decklint.com")).toBe(true);
      expect(entry.lastModified).toBeUndefined();
    }
  });
});
