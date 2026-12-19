# 0004. Pro entitlements: Postgres subscriptions table, webhook-as-truth

**Date**: 2026-12-19
**Status**: Accepted

## Summary

Pro subscriptions (strategy §3–§4, build sequence step 3) store their entitlement in a **Postgres `subscriptions` table keyed by the Clerk user id**. The Paddle webhook is the sole writer (NDA-278 webhook-as-truth): checkout, the success URL, and Paddle's UI never grant access — they only cause a webhook to eventually arrive. Feature gates read one helper, `isPro(userId)`. The whole billing surface is **env-gated like Clerk**: without `PADDLE_*` configuration the app runs fully unauthenticated-to-billing (no `/pro` checkout, no cap enforcement, no portal), exactly as it runs without auth keys today. The first release is the **billing platform only** — cap enforcement, unlimited decks for Pro, the ad-free flag, and the Customer Portal link; deck history and deep analysis are later feature tickets that reuse `isPro`.

## Requirements

**Acceptance criteria**:

- **AC-1**: `subscriptions` rows are written only by the webhook handler; a valid Paddle signature is verified (official SDK, `Paddle-Signature`, default 5s timestamp tolerance) before any write, and unverifiable payloads are rejected without side effects.
- **AC-2**: truth events upsert idempotently — replaying the same event never double-counts or regresses a status (`transaction.paid` records, `subscription.*` status transitions, cancel/expiry revoke).
- **AC-3**: `isPro(userId)` is the single gate used by feature checks; free users saving a 6th cloud deck are stopped server-side with a status the UI turns into an upgrade prompt linking `/pro`; Pro users are unlimited.
- **AC-4**: without Paddle env vars the billing surface is dormant (page renders no checkout, cap does not enforce, portal link absent) and the full existing suite stays green — the repo's env-gating pattern.
- **AC-5**: the checkout server action requires a signed-in user and passes their id as `custom_data.user_id`; the client opens Paddle.js with the server-created transaction id; success URL grants nothing (webhook-as-truth).
- **AC-6**: cancels/payment-method changes happen only in Paddle's hosted Customer Portal; the app never handles card data.

## Decision

**Chosen option**: Option A — Postgres `subscriptions` table.

- **A: Postgres table keyed by Clerk user id.** Webhook upserts; `isPro` queries; survives a processor migration (Stripe Managed Payments is a recorded later option), joins with deck data, no per-request network dependency. **Chosen.**
- **B: Clerk privateMetadata.** One fewer store, but couples money state to the identity vendor and pushes webhook writes through a second API; a Paddle→Stripe or Clerk→other move loses history. Rejected.
- **C: Query Paddle per request.** No local state, but every feature gate pays latency and availability to a third party, and the data is unqueryable for metrics. Rejected.

**Scope decision (sequencing, recorded here for context):** first release = billing core only (cap, unlimited, ad-free flag, portal). Deck history, deep analysis, folders stay out — folders are post-launch per the strategy matrix; history and deep analysis become separate tickets gated by `isPro`.

## Consequences

**Positive**:
- One query answers "is this user Pro?" in the same DB layer decks already use; entitlement outlives Paddle.
- Env-gating keeps the repo's central property: the app must run fully with zero billing configuration.

**Negative**:
- A migration owns a money-adjacent table — schema changes here need the same care as `decks`.
- Webhook handling is eventually consistent: between payment and webhook arrival the user is still free (accepted; webhook-as-truth forbids shortcutting via success URL).

**Neutral**:
- `/pro` is a static-ish pricing page; the cap banner is the only new contextual UI.
- Ad-free is stored from day one but has no visible effect until ads exist (strategy: ads only past ~10k visits).

## Follow-up

- [ ] Live end-to-end (checkout → webhook → gate flips) blocked on HITL prerequisites: Paddle sandbox account + prices, Clerk keys (NDA-332), deployed webhook URL (Vercel gate)
- [ ] Deck history and deep analysis: separate feature tickets using `isPro`
- [ ] Paddle sub-$10 bespoke rate: ask at signup (strategy §3)

## Rationale

Decision history lives in [rationale.md](rationale.md).
