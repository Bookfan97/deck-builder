# Research: Launch

**Date**: 2026-12-31 | **Plan**: [plan.md](./plan.md)

## Questions

1. Is the Vercel fair-use block (NDA-299) still active, and what does clearing it require?
2. What production env vars exist vs. required (`.env.example` is the checklist)?
3. Which monitoring system did NDA-304 wire?

## Findings

1. Resolve at execution time: attempt deploy; if blocked, NDA-299 governs (its resolution — support ticket/quota — is outside this feature's code scope; file/escalate and stop per FR-001).
2. Diff `.env.example` against the production env-var set at deploy time; every missing var is a deploy blocker listed in the report.
3. NDA-304 is Done — read its Linear issue/ADR for the tracker name, then verify live (FR-004) rather than re-wiring.

## Decision

Launch = orchestration + verification only; every obstacle becomes a Linear bug, never an inline fix (constitution: small diffs, spec-before-code).
