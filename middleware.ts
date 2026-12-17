import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Only the "my decks" index is auth-gated. Everything else — building,
// sharing, editing via token — stays free and public (free-tier guarantee).
const isProtected = createRouteMatcher(["/decks"]);

// Without Clerk keys the app runs fully unauthenticated: auth() would throw
// if clerkMiddleware weren't installed, so fall through to a plain middleware.
const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default clerkEnabled
  ? clerkMiddleware(async (auth, req) => {
      if (isProtected(req)) await auth.protect();
    })
  : () => NextResponse.next();
