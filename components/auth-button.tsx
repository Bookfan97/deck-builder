"use client";

import Link from "next/link";
import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

// Next inlines NEXT_PUBLIC_* at build time; without keys the whole auth
// surface stays out of the DOM (provider is also not mounted).
export function AuthButton() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null;

  return (
    <>
      <SignedOut>
        <SignInButton mode="modal">
          <button
            type="button"
            className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
          >
            Sign in
          </button>
        </SignInButton>
      </SignedOut>
      <SignedIn>
        <Link
          href="/decks"
          className="text-sm text-primary underline-offset-4 hover:underline"
        >
          My decks
        </Link>        <UserButton />
      </SignedIn>
    </>
  );
}
