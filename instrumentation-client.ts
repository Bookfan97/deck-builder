// Client-side Sentry init (ADR 0006). Gated on the build-time env and loaded
// dynamically so key-less builds never fetch the Sentry chunk — the same
// pattern as components/clerk-slots.tsx. Next documents the import() as
// fire-and-forget: only sync top-level code is guaranteed before hydration.
if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  void import("@sentry/nextjs").then((Sentry) =>
    Sentry.init({ dsn: process.env.NEXT_PUBLIC_SENTRY_DSN }),
  );
}
