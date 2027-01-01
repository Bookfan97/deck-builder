# Tasks: Launch deck-builder

**Input**: Design documents from `/specs/004-launch-deck-builder/`
**Prerequisites**: plan.md, spec.md, research.md, contracts/launch-checklist.md, quickstart.md

> ⚠ Dependency order follows the contract. A stop at 1.x or 2.x halts everything after.

## Phase 1: Deploy gates

- [ ] 1.1 Attempt/verify Vercel account usable; if fair-use block active, escalate via NDA-299 and STOP (files: Linear) `⚠ BLOCKED by —`
- [ ] 1.2 Diff `.env.example` against production env vars; file bug for each missing var and STOP if any missing (files: Linear, evidence) `⚠ BLOCKED by 1.1`
- [ ] 1.3 Deploy to Vercel with production env vars (NDA-298); verify live URL serves real data (files: evidence/) `⚠ BLOCKED by 1.2`

## Phase 2: Verification gates

- [ ] 2.1 Run feature 002's smoke sweep against this deploy; overall verdict must be PASS (files: link `specs/002-production-smoke-test/report.md`) `⚠ BLOCKED by 1.3`
- [ ] 2.2 Observability probe: trigger test error, confirm capture in the NDA-304 tracker (files: evidence/) `⚠ BLOCKED by 1.3`
- [ ] 2.3 E2E happy paths — MTG and Pokémon — against production (files: CI logs) `⚠ BLOCKED by 1.3`
- [ ] 2.4 Regression probes: no pokemontcg.io remnants (ADR 0003); no active paywall path (FR-002) (files: evidence/) `⚠ BLOCKED by 2.1`

## Phase 3: User Story 4 / report

- [ ] 3.1 Compile `launch-report.md`: contract rows 1–8, verdicts, evidence links (files: `specs/004-launch-deck-builder/launch-report.md`) `⚠ BLOCKED by 2.1, 2.2, 2.3, 2.4`
- [ ] 3.2 Update context/progress-tracker.md and close NDA-281 when all SC met (files: `context/progress-tracker.md`, Linear) `⚠ BLOCKED by 3.1`
- [ ] 3.3 Constitution re-check: no inline fixes along the way — every obstacle was a Linear bug; launch stayed fully free `⚠ BLOCKED by 3.2`
