import type { Instrumentation } from "next";

// Sentry error tracking (ADR 0006) — env-gated like Clerk/Paddle/Arcjet:
// dormant until NEXT_PUBLIC_SENTRY_DSN is set. The DSN is public by design
// (it ships in browser bundles anyway), so one var drives server and client.
export async function register() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (process.env.NEXT_RUNTIME === "nodejs" && dsn) {
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({ dsn, environment: process.env.VERCEL_ENV ?? "development" });
  }
}

// Reports errors from Server Components, route handlers and server actions
// to Sentry. No-op without a DSN.
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
  const Sentry = await import("@sentry/nextjs");
  Sentry.captureRequestError(error, request, context);
};
