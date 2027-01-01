# Implementation Plan: Launch deck-builder

**Branch**: `004-launch-deck-builder` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

## Summary

Orchestration feature, not new code: clear the Vercel blocker (NDA-299) if live, deploy with production env vars (NDA-298), verify monitoring live (NDA-304 done → verify), run feature 002's smoke sweep and both games' E2E against production, then compile a launch report. Launch is fully free — billing (feature 001) stays dormant per strategy §8 step 1.

## Technical Context

**Language/Version**: TypeScript, Next.js 16; Playwright for E2E
**Primary Dependencies**: Vercel (deploy), monitoring stack from NDA-304, existing CI
**Storage**: N/A
**Testing**: feature 002 sweep + both-game E2E against production
**Target Platform**: Vercel production
**Project Type**: release-orchestration
**Performance Goals**: N/A
**Constraints**: fully free launch (FR-002); fair-use block may halt deploy (NDA-299); smoke pass required before "done"
**Scale/Scope**: 1 deploy, 1 sweep, 1 observability probe, 1 report

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Spec Before Code**: orchestration follows this spec; fixes discovered en route become Linear bugs, not scope creep. PASS.
- **Test-First**: verification tasks are the tests. PASS.
- **Domain Correctness**: launch posture copied from strategy §8. PASS.
- **Small Diffs**: reuses features 002 and NDA-304; builds nothing new. PASS.

## Project Structure

### Documentation (this feature)

```text
specs/004-launch-deck-builder/
├── plan.md  research.md  quickstart.md
├── contracts/          # launch checklist
└── tasks.md
```

### Source Code (repository root)

```text
└── specs/004-launch-deck-builder/launch-report.md   # produced by execution
```

## Complexity Tracking

None.
