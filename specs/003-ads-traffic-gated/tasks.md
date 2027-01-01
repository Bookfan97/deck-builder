# Tasks: Ads Implementation (Traffic-Gated)

**Input**: Design documents from `/specs/003-ads-traffic-gated/`
**Prerequisites**: plan.md, spec.md, research.md, contracts/ad-rules.md, quickstart.md

> ⚠ **Everything after Phase 1 is conditional on the gate.** If 1.1 fails, stop; the feature stays Backlog (FR-001).

## Phase 1: The Gate (runs first, no code)

- [ ] 1.1 Read analytics: record current visits vs 10k gate in this file's verdict line; **FAIL → STOP, no further tasks** (files: none) `⚠ BLOCKED by —`
- [ ] 1.2 Record gate verdict: `GATE: PASS (visits=NNNN)` or `GATE: FAIL — remains Backlog` (files: `specs/003-ads-traffic-gated/gate-verdict.md`) `⚠ BLOCKED by 1.1`

## Phase 2: Foundational (Tests First — constitution NON-NEGOTIABLE)

- [ ] 2.1 Write failing tests: isPro → no slot render and no fetch; free → slot renders (files: `tests/ads/gating.test.tsx`) `⚠ GATED by 1.2 PASS`
- [ ] 2.2 Write failing tests: consent state blocks ad request until granted; persists (files: `tests/ads/consent.test.ts`) `⚠ GATED by 1.2 PASS`

## Phase 3: User Story 2 (P1) — Free see ads, Pro never do

- [ ] 3.1 Build `AdSlot` (isPro null-return before render/fetch) + `config/ads.ts` network/placements per contract (files: `components/ads/AdSlot.tsx`, `config/ads.ts`) `⚠ BLOCKED by 2.1`
- [ ] 3.2 Consent lib: no ad request before consent where required (files: `lib/consent.ts`) `⚠ BLOCKED by 2.2`
- [ ] 3.3 Place AdSlot in allowed rows of the contract table only (files: page templates) `⚠ BLOCKED by 3.1`

## Phase 4: User Story 3 (P2) — Network choice as config

- [ ] 4.1 Wire AdSense (no-minimum network) behind `config/ads.ts`; document Journey/Raptive thresholds as swap notes (files: `config/ads.ts`) `⚠ BLOCKED by 3.3`

## Phase 5: Final Verification

- [ ] 5.1 Playwright: free vs Pro render split; EU consent network-tab check (SC-002, SC-003) (files: `tests/e2e/ads.spec.ts`) `⚠ BLOCKED by 4.1`
- [ ] 5.2 Regression: five guaranteed verbs + search/validate/share unchanged with ads on (SC-004) (files: `tests/e2e/core-flows.spec.ts`) `⚠ BLOCKED by 5.1`
- [ ] 5.3 Constitution re-check: gate recorded before code; placements honor strategy §5/§6 `⚠ BLOCKED by 5.2`
