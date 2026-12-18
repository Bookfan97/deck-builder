"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

// Clerk bytes must not ship while the feature is dormant: each slot reads the
// build-time env (inlined NEXT_PUBLIC_), renders nothing without keys, and
// only then mounts its lazily imported child, so the Clerk chunks are never
// fetched — or even referenced in the HTML — in a keys-less build.
const ClerkProvider = dynamic(() =>
  import("@clerk/nextjs").then((m) => m.ClerkProvider),
);
const AuthButton = dynamic(() =>
  import("@/components/auth-button").then((m) => m.AuthButton),
);
const PublishControls = dynamic(() =>
  import("@/components/publish-controls").then((m) => m.PublishControls),
);

export function ClerkGate({ children }: { children: ReactNode }) {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return <>{children}</>;
  return <ClerkProvider>{children}</ClerkProvider>;
}

export function AuthButtonSlot() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null;
  return <AuthButton />;
}

type PublishProps = Parameters<
  typeof import("@/components/publish-controls").PublishControls
>[0];

export function PublishControlsSlot(props: PublishProps) {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null;
  return <PublishControls {...props} />;
}
