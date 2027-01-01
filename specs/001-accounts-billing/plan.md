# Implementation Plan: Accounts and Pro Billing Activation

**Branch**: `001-accounts-billing` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

## Summary

Most billing code already exists (NDA-314/316/317/319/320 Done; ADR 0004). This feature completes sign-in (NDA-318), activates checkout against real sign-ins, and builds the NDA-321 revenue-ops remainder (refunds, cancellation edge cases, dunning) — wiring, verification, and the missing operational surface, not a greenfield billing system.

## Technical Context

**Language/Version**: TypeScript, Next.js 16 (App Router)
**Primary Dependencies**: Clerk (auth, keys via NDA-332), Paddle SDK (MoR, ADR 0004), Drizzle + Neon Postgres, Arcjet
**Storage**: Neon Postgres via Drizzle (subscriptions table exists — slice 1)
**Testing**: Vitest (unit/webhook contract tests), Playwright (checkout E2E in sandbox)
**Target Platform**: Vercel production + local dev
**Project Type**: web-service (App Router app)
**Performance Goals**: webhook → entitlement flip visible on next request (< 1 request lag)
**Constraints**: five guaranteed verbs never paywalled; entitlement only from subscription state; Scryfall/TCGi legal posture (strategy §5)
**Scale/Scope**: 1 sign-in flow, 1 checkout path, 3 webhook event classes, 1 ops surface

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Spec Before Code**: this plan follows the approved spec; no unscoped work. PASS.
- **Test-First**: tests precede each slice (tasks ordered so). PASS.
- **Domain Correctness**: pricing/matrix copied from strategy §4, not re-invented. PASS.
- **Small Diffs**: reuses Done slices; builds only the remainder. PASS.

## Project Structure

### Documentation (this feature)

```text
specs/001-accounts-billing/
├── plan.md  research.md  data-model.md  quickstart.md
├── contracts/    # webhook + entitlement contracts
└── tasks.md      # (/speckit.tasks)
```

### Source Code (repository root)

```text
├── app/api/paddle/webhook/        # exists (NDA-320) — extend for refunds
├── app/(auth)/                    # sign-in (NDA-318, In Progress)
├── lib/entitlements.ts            # derive isPro/caps (exists) — verify + test
├── lib/paddle/                    # checkout session, portal link
└── tests/                         # Vitest contract tests, Playwright sandbox E2E
```

## Complexity Tracking

None — no constitution violations.
