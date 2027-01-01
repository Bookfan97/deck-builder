# Tasks: Production Smoke Test Against the Live URL

**Input**: Design documents from `/specs/002-production-smoke-test/`
**Prerequisites**: plan.md, spec.md, research.md, contracts/sweep-checklist.md, quickstart.md

## Phase 1: Setup

- [ ] 1.1 Resolve live production URL; probe it (status, console). If down or deploys blocked (NDA-299), file the launch-blocking bug and STOP — sweep cannot run (files: none, Linear) `⚠ BLOCKED by —`

## Phase 2: Foundational

- [ ] 2.1 Stand up Playwright config + scripted specs for checklist rows 1–5 against LIVE_URL (files: `specs/002-production-smoke-test/e2e/`) `⚠ BLOCKED by 1.1`

## Phase 3: User Story 1 (P1) — Full path sweep

- [ ] 3.1 Run scripted rows 1–5; capture evidence (files: `specs/002-production-smoke-test/evidence/`) `⚠ BLOCKED by 2.1`
- [ ] 3.2 Manual rows 6–8: affiliate CTA + disclosure, dark mode, mobile 390px; capture evidence `⚠ BLOCKED by 3.1`
- [ ] 3.3 File a Linear bug for every failure with repro + evidence; link from results (files: Linear) `⚠ BLOCKED by 3.2`

## Phase 4: User Story 2 (P2) — Evidence pack

- [ ] 4.1 Write `report.md`: per-path verdicts, evidence links, bug links, overall verdict per SC-004 (files: `specs/002-production-smoke-test/report.md`) `⚠ BLOCKED by 3.3`

## Phase 5: Final Verification

- [ ] 5.1 Re-run scripted rows on the same deploy; verdicts match first run (SC-003) `⚠ BLOCKED by 4.1`
- [ ] 5.2 Constitution re-check: zero code changes in this feature — every failure is a bug, not a patch `⚠ BLOCKED by 5.1`
