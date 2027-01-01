# Tasks: Accounts and Pro Billing Activation

**Input**: Design documents from `/specs/001-accounts-billing/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/paddle-webhooks.md, quickstart.md

## Phase 1: Setup

- [ ] 1.1 Confirm dev keys (Clerk, Paddle sandbox) in `.env`; document any missing key as a blocker on NDA-332 (files: `.env.example`)

## Phase 2: Foundational (Tests First — constitution NON-NEGOTIABLE)

- [ ] 2.1 Write failing Vitest contract tests for all four webhook events in contracts/paddle-webhooks.md, including refund and past-due (files: `tests/webhooks/paddle.test.ts`) `⚠ BLOCKED by 1.1`
- [ ] 2.2 Write failing tests for entitlement derivation: isPro states, 5-deck free cap, five-guaranteed-verbs always free (files: `tests/entitlements.test.ts`) `⚠ BLOCKED by 1.1`

## Phase 3: User Story 1 (P1) — Sign in and profile-scoped decks

- [ ] 3.1 Finish NDA-318: sign-in flow wired to the decided provider; decks scoped per profile (files: `app/(auth)/`, `lib/decks.ts`) `⚠ BLOCKED by 2.2`
- [ ] 3.2 Verify US1: sign out/in round-trip Playwright test (files: `tests/e2e/signin.spec.ts`) `⚠ BLOCKED by 3.1`

## Phase 4: User Story 2 (P1) — Subscribe through Paddle

- [ ] 4.1 Extend webhook handler for refund + past-due events per contract (files: `app/api/paddle/webhook/`) `⚠ BLOCKED by 2.1`
- [ ] 4.2 Sandbox checkout E2E: upgrade → isPro on next request → cancel at period boundary (files: `tests/e2e/checkout.spec.ts`) `⚠ BLOCKED by 4.1`
- [ ] 4.3 Verify SC-004: audit that no code path sets Pro state outside webhooks (files: `tests/entitlements.test.ts`) `⚠ BLOCKED by 4.1`

## Phase 5: User Story 3 (P2) — Revenue ops

- [ ] 5.1 Refund propagation test green: refunded → entitlement lost next request (extends 2.1) (files: `tests/webhooks/paddle.test.ts`) `⚠ BLOCKED by 4.1`
- [ ] 5.2 Dunning behavior: past-due grace then cancel, per Paddle retry schedule (files: `tests/webhooks/paddle.test.ts`) `⚠ BLOCKED by 4.1`

## Phase 6: Final Verification

- [ ] 6.1 Full Vitest + Playwright suites green; matrix pricing copy matches strategy §4 (files: `specs/001-accounts-billing/` evidence) `⚠ BLOCKED by 3.2, 4.2, 4.3, 5.1, 5.2`
- [ ] 6.2 Constitution re-check: spec-before-code held, no scope creep into NDA-332 (keys) or launch (NDA-281) `⚠ BLOCKED by 6.1`
