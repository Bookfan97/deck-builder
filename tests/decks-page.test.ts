// Signed-out /decks (NDA-391): an explanation instead of a silent redirect
// home. The redirect only exists behind present Clerk keys, so it is
// unreachable in E2E's no-keys environment — asserted here with mocks.
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const authMock = vi.fn();
const redirectMock = vi.fn();
const listMock = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => authMock() }));
vi.mock("next/navigation", () => ({
  redirect: (...args: unknown[]) => redirectMock(...args),
}));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("@/lib/decks", async (orig) => ({
  ...(await orig<typeof import("@/lib/decks")>()),
  listDecksByOwner: (...args: unknown[]) => listMock(...args),
}));

import MyDecksPage from "@/app/decks/page";

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

describe("/decks signed-out (NDA-391)", () => {
  it("explains instead of redirecting, and loads no deck data", async () => {
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "pk_test_x");
    authMock.mockResolvedValue({ userId: null });
    const html = renderToStaticMarkup(
      await MyDecksPage({ searchParams: Promise.resolve({}) }),
    );
    expect(html).toContain("Sign in with the button in the header");
    expect(html).toContain("My decks");
    expect(redirectMock).not.toHaveBeenCalled();
    expect(listMock).not.toHaveBeenCalled();
  });
});

describe("/decks site search (NDA-392)", () => {
  it("signed-in renders the name-search form carrying the landed q", async () => {
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "pk_test_x");
    authMock.mockResolvedValue({ userId: "u1" });
    listMock.mockResolvedValue([]);
    const html = renderToStaticMarkup(
      await MyDecksPage({ searchParams: Promise.resolve({ q: "my deck" }) }),
    );
    expect(html).toContain('name="q"');
    expect(html).toContain('value="my deck"');
    expect(html).toContain('action="/decks"');
    expect(redirectMock).not.toHaveBeenCalled();
    // The list itself streams behind Suspense (async server child), so the
    // q passthrough into listDecksByOwner is asserted at the E2E/unit seam
    // of the query builder instead (lib coverage via community + code read).
  });
});
