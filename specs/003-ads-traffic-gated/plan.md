# Implementation Plan: Ads Implementation (Traffic-Gated)

**Branch**: `003-ads-traffic-gated` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

## Summary

Two-stage: **stage 0 verifies the traffic gate** (FR-001 — if it fails, stop, feature stays Backlog). Post-gate: a single ad-slot component gated by the existing `isPro` derivation, network selection as config, consent before first ad request, placements that never touch the guaranteed-verb flows.

## Technical Context

**Language/Version**: TypeScript, Next.js 16
**Primary Dependencies**: chosen network SDK (AdSense script tag initially — no-minimum threshold), consent tooling (lightweight consent state; no new vendor unless needed)
**Storage**: consent state (cookie/localStorage); no DB
**Testing**: Vitest (gate logic, isPro gating), Playwright (render free vs Pro, consent behavior, regression of core flows)
**Target Platform**: Vercel production
**Project Type**: web-service
**Performance Goals**: ad scripts must not block the five verbs' LCP; lazy-load below-fold slots
**Constraints**: strategy §2 gate; §5 legal posture (consent, no ads beside card images); §6 free-flow protection; Pro ad-free standing entitlement
**Scale/Scope**: 1 config surface, 2–3 placements, 1 consent gate

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Spec Before Code**: FR-001 stops code before the gate clears. PASS.
- **Test-First**: free/Pro/consent tests precede slots (tasks ordered so). PASS.
- **Domain Correctness**: thresholds and placements copied from strategy §2/§5/§6/§7. PASS.
- **Small Diffs**: one component + config; no new vendor stack. PASS.

## Project Structure

### Documentation (this feature)

```text
specs/003-ads-traffic-gated/
├── plan.md  research.md  quickstart.md
├── contracts/          # placement rules + gate condition
└── tasks.md
```

### Source Code (repository root)

```text
├── components/ads/AdSlot.tsx        # isPro-gated slot (post-gate)
├── config/ads.ts                    # network + placements (FR-005)
├── lib/consent.ts                   # consent state before ad requests (FR-004)
└── tests/                           # gate, gating, consent, regression
```

## Complexity Tracking

None.
