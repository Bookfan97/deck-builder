"use client";

import { Show, SignInButton, UserButton } from "@clerk/nextjs";

// Next inlines NEXT_PUBLIC_* at build time; without keys the whole auth
// surface stays out of the DOM (provider is also not mounted).
export function AuthButton() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null;

  return (
    <>
      <Show when="signed-out">
        <SignInButton mode="modal">
          <button
            type="button"
            className="h-9 shrink-0 whitespace-nowrap rounded-md border px-3 text-sm hover:bg-muted"
          >
            Sign in
          </button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Request fresh auth instead of reusing a cached signed-out redirect. */}
        <a
          href="/decks"
          className="shrink-0 whitespace-nowrap text-sm text-primary underline-offset-4 hover:underline"
        >
          My decks
        </a>
        <UserButton />
      </Show>
    </>
  );
}
