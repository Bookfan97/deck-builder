import { clerkMiddleware } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/db";
import { decks } from "@/db/schema";

// Without Clerk keys the app runs fully unauthenticated: auth() would throw
// if clerkMiddleware weren't installed, so fall through to a plain proxy.
// With keys, this is context only — /decks does its own resource-based
// check (app/decks/page.tsx redirects signed-out users). Path matchers like
// createRouteMatcher are deprecated by Clerk in favor of exactly that
// pattern, and the old middleware protect() was redundant with the page's
// own redirect.
const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

// /decks/new, /decks/gallery and /decks/community are real routes; any
// other single segment under /decks/ is a deck id attempt, and the opengraph
// image route keeps its own subpath.
const DECK_ROUTE = /^\/decks\/([^/]+)(\/(edit|history))?\/?$/;
const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DECK_ROUTES = new Set(["new", "gallery", "community"]);

// A request-time notFound() in the page runs after the Cache Components
// shell has been sent, so it can only render the 404 UI with HTTP 200 (Next
// docs, loading.md "Status codes" — the full-check's soft-404 finding). The
// check belongs here, before streaming starts: a malformed id, a missing
// deck, or a wrong edit token rewrites to the app's not-found route, which
// answers 404. One indexed lookup per deck navigation; any failure fails
// open so a database blip never breaks a live share link.
async function deckGuard(req: NextRequest): Promise<NextResponse | null> {
  const match = DECK_ROUTE.exec(req.nextUrl.pathname);
  if (!match) return null;
  const [, id, , kind] = match;
  if (DECK_ROUTES.has(id)) return null;
  const notFoundResponse = () =>
    NextResponse.rewrite(new URL("/_not-found", req.nextUrl));
  if (!UUID.test(id)) return notFoundResponse();
  try {
    const [row] = await getDb()
      .select({ editToken: decks.editToken })
      .from(decks)
      .where(eq(decks.id, id))
      .limit(1);
    if (!row) return notFoundResponse();
    if (kind === "edit") {
      const token = req.nextUrl.searchParams.get("edit");
      if (!token || token !== row.editToken) return notFoundResponse();
    }
    return null;
  } catch {
    return null;
  }
}

async function handler(req: NextRequest): Promise<NextResponse> {
  const blocked = await deckGuard(req);
  if (blocked) return blocked;
  return NextResponse.next();
}

export default clerkEnabled
  ? clerkMiddleware((_auth, req) => handler(req))
  : handler;
