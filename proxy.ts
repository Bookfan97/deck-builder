import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Without Clerk keys the app runs fully unauthenticated: auth() would throw
// if clerkMiddleware weren't installed, so fall through to a plain proxy.
// With keys, this is context only — /decks does its own resource-based
// check (app/decks/page.tsx redirects signed-out users). Path matchers like
// createRouteMatcher are deprecated by Clerk in favor of exactly that
// pattern, and the old middleware protect() was redundant with the page's
// own redirect.
const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default clerkEnabled ? clerkMiddleware() : () => NextResponse.next();
