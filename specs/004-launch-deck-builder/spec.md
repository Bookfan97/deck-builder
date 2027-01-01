# Feature Specification: Launch deck-builder

**Feature Branch**: `004-launch-deck-builder`

**Created**: 2026-12-31

**Status**: Draft

**Input**: User description: "NDA-281 — ship deck-builder publicly (build-plan Phase 4). Done when: the production URL is live with env vars set, a full smoke test passes against real data, and errors are observable. Sources: context/build-plan.md §Phase 4, context/progress-tracker.md."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Production is live with env vars (P1)

The app runs on its production URL with the full production environment variable set, behind the resolved Vercel account (the fair-use block, NDA-299, is cleared first if it still applies).

**Why this priority**: Nothing downstream (smoke test, observability check, public launch) exists without a live deploy.

**Independent Test**: Production URL serves the home page with real data; `.env`-dependent features (card sources, Arcjet) function — not just static render.

**Acceptance Scenarios**:

1. Given the Vercel account is usable, when deploy runs with production env vars, then the live URL serves the app.
2. Given the fair-use block persists (NDA-299), when deploy is attempted, then the blocker is resolved or escalated before anything else proceeds.

### User Story 2 - Full smoke test passes against real data (P1)

The production smoke sweep (feature 002 / NDA-306) runs against the live URL and passes — every path green or its failures filed as bugs.

**Why this priority**: The launch criterion itself; also the gate that keeps a broken deploy from going public.

**Independent Test**: report.md from feature 002 shows overall pass on this deploy.

### User Story 3 - Errors are observable (P1)

When something breaks in production, it lands in the monitoring/error-tracking system wired in NDA-304 (Done) — verified live, not just configured.

**Why this priority**: "Observable" is in NDA-281's done-when; an unverified dashboard is not observability.

**Independent Test**: Trigger a test error in production; it appears in the error tracker with context.

### User Story 4 - Final QA: E2E happy paths for both games (P2)

The build-plan Phase 4 item — Playwright happy paths for MTG and Pokémon pass against the production deploy.

**Independent Test**: Both game suites green on the live URL.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Deploy to Vercel with production environment variables (NDA-298); resolve the fair-use block first if present (NDA-299).
- **FR-002**: Launch posture is **fully free, no paywall code** (strategy §8 step 1) — billing features stay dormant; this launch does not depend on feature 001.
- **FR-003**: The smoke test (feature 002) must report overall pass on the production deploy before the launch is called done.
- **FR-004**: Monitoring/error tracking (NDA-304, Done) must be verified live: a test error is captured with useful context.
- **FR-005**: E2E happy paths for both MTG and Pokémon pass against production (build-plan Phase 4).
- **FR-006**: Pokémon card source is TCGdex (ADR 0003, done) — verify no pokemontcg.io remnants in production behavior.

### Key Entities

- **Deploy**: a production release + its env-var set; the unit the smoke test runs against.
- **Launch report**: roll-up — deploy state, smoke report link, observability proof, E2E results.

## Success Criteria *(mandatory)*

- **SC-001**: Production URL live, serving real data with env vars set.
- **SC-002**: Smoke test overall pass (feature 002's SC-004 definition) on that deploy.
- **SC-003**: A deliberately triggered error appears in the tracker.
- **SC-004**: Both games' E2E happy paths green on production.
- **SC-005**: Launch report exists and links all of the above.
