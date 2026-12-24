# 0006. Monitoring and error tracking: Sentry, env-gated

**Date**: 2026-12-23
**Status**: Accepted

## Summary

Error tracking is **Sentry** (`@sentry/nextjs` 11.x), wired the same way as Clerk, Paddle and Arcjet: everything is **env-gated on `NEXT_PUBLIC_SENTRY_DSN`** and the app runs with zero monitoring configuration until that var is set. One public-by-design DSN var drives both server and client init (a DSN is not a secret — it ships in browser bundles anyway). Forced failures are proven to reach the tracker by a test that points the real SDK at a local HTTP sink (`tests/monitoring.test.ts`); live visibility in a Sentry project is the owner step below.

## Requirements

**Acceptance criteria**:

- **AC-1**: A decision between Vercel's built-in error tracking and Sentry is recorded with rationale (this file).
- **AC-2**: Server-side failures (Server Components, route handlers, server actions) reach the tracker through Next's `onRequestError` hook.
- **AC-3**: Client-side route failures reach it through `app/error.tsx`.
- **AC-4**: Without `NEXT_PUBLIC_SENTRY_DSN` nothing runs — no SDK init, no network calls, no Sentry chunk fetched by the browser — and the existing suite stays green (the repo's env-gating pattern, ADR 0004 AC-4).
- **AC-5**: A forced failure is demonstrably captured without needing any external account (local-sink test).

## Decision

**Chosen option**: Option B — Sentry behind an env var.

- **A: Vercel built-in error tracking.** Zero setup, but the Vercel team is currently blocked at account level for fair use (NDA-299), so the dashboard that would make errors *visible* cannot be relied on or verified now, and there is no code path to prove locally. Rejected — revisit when the Vercel account is unblocked if ever needed as a second channel.
- **B: Sentry SDK, dormant until `NEXT_PUBLIC_SENTRY_DSN` is set.** Wireable and fully testable with zero account setup (local sink proves the wire path), matches the repo's env-gating convention, free tier is enough at launch, and gives richer alerts/grouping later. **Chosen.**

**Wiring** (all reads of the env at call time or build-time gate):

- `instrumentation.ts` — `register()` inits the Node SDK when `NEXT_RUNTIME === "nodejs"` and the DSN is set; `onRequestError` forwards server request errors via `Sentry.captureRequestError`. Edge runtime (`proxy.ts`) is not inited for now.
- `instrumentation-client.ts` — client init behind the build-time gate with a dynamic `import()`, so key-less builds never fetch the Sentry chunk (the `components/clerk-slots.tsx` pattern; verified in the build output — the loader chunk is referenced but never requested without the DSN).
- `app/error.tsx` — `useEffect` reports caught route failures when configured.
- `.env.example` — commented stub for the new var.

## Consequences

**Positive**:
- Zero external setup to ship: CI, local dev and key-less builds behave exactly as before (AC-4 proven by the dormant test path).
- One forced error → one envelope on the wire is asserted in CI (`tests/monitoring.test.ts` + `tests/error-boundary.test.ts`).

**Negative**:
- Until the owner sets a DSN, errors are visible only in Vercel logs — the tracker itself is dormant by design.
- Source maps are not uploaded, so browser stack traces will be minified until the follow-up below runs.

**Neutral**:
- The SDK is ~490KB on disk in `.next` chunks, fetched only when the DSN is set or an error is reported with the DSN set.

## Follow-up (owner steps)

- [ ] Create a Sentry project (free tier) and set `NEXT_PUBLIC_SENTRY_DSN` in Doppler + Vercel env; then confirm the forced-failure event appears in the Sentry UI.
- [ ] Source maps: wrap `next.config.ts` with `withSentryConfig` and set `SENTRY_AUTH_TOKEN` (+ org/project) so browser traces are readable.
- [ ] Optional: `sentry.edge.config.ts` for `proxy.ts` errors; `app/global-error.tsx` for root-layout client crashes (server-side root errors already reach `onRequestError`).
