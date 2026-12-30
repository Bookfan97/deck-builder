// Route-level loading states (NDA-389): every root loading.tsx must render
// the shared skeleton pulse. renderToStaticMarkup keeps these deterministic —
// no dev-server stream racing. createElement, not JSX: the vitest include
// pattern only matches *.test.ts. In-page Suspense fallbacks on /collection,
// /decks and now /cards (its ResultsSkeleton — /cards lost its loading.tsx so
// cards/[game]/[id] below it can return real 404s, AGENTS.md loading rule)
// are asserted through their E2E flows instead.
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h, type ReactElement } from "react";
import { describe, expect, it } from "vitest";

import CommunityLoading from "@/app/decks/community/loading";
import GalleryLoading from "@/app/decks/gallery/loading";
import NewDeckLoading from "@/app/decks/new/loading";
import ProLoading from "@/app/pro/loading";

const routes: Array<[string, () => ReactElement]> = [
  ["/decks/new", NewDeckLoading],
  ["/decks/gallery", GalleryLoading],
  ["/decks/community", CommunityLoading],
  ["/pro", ProLoading],
];

describe.each(routes)("loading state for %s", (_route, Loading) => {
  it("renders skeleton pulse markup", () => {
    const html = renderToStaticMarkup(h(Loading, {}));
    expect(html).toContain("animate-pulse");
    expect(html).toContain("bg-muted");
  });
});
