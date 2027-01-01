# Implementation Plan: Production Smoke Test Against the Live URL

**Branch**: `002-production-smoke-test` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

## Summary

A checklist-driven manual/agent sweep of the live production URL covering eight named paths, with evidence capture per path, Linear bug filing for failures, and a single report artifact. No application code changes — failures become bugs, not patches, inside this feature.

## Technical Context

**Language/Version**: Markdown report + Playwright (optional scripted probes) under Node 20
**Primary Dependencies**: Playwright for scripted paths where stable; browser + mobile emulation for the rest; Linear for bug filing
**Storage**: N/A (evidence files in the repo or linked)
**Testing**: this feature *is* the test — no unit suite
**Target Platform**: production URL (Vercel), real mobile viewport widths
**Project Type**: qa-verification
**Performance Goals**: N/A
**Constraints**: production-only (FR-004); do not fix code here — file bugs (keeps scope clean)
**Scale/Scope**: 8 paths, 1 report, N bugs

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Spec Before Code**: no code; the checklist is the spec. PASS.
- **Test-First**: N/A (verification feature; its own checklist precedes execution). PASS.
- **Domain Correctness**: share URLs and affiliate disclosures verified as the strategy requires (§6). PASS.
- **Small Diffs**: read-only against production. PASS.

## Project Structure

### Documentation (this feature)

```text
specs/002-production-smoke-test/
├── plan.md  research.md  quickstart.md
├── contracts/          # the sweep checklist (path list)
└── tasks.md
```

### Source Code (repository root)

```text
├── (no app changes — failures are filed as Linear bugs)
└── specs/002-production-smoke-test/report.md   # produced by execution
```

## Complexity Tracking

None.
