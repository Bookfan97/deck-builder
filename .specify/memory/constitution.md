# Deck Builder Constitution

## Core Principles

### I. Spec Before Code (NON-NEGOTIABLE)
No feature work starts from a one-line prompt. Every feature gets a spec (`specs/NNN-name/spec.md`) before implementation, then a plan, then tasks. Implementation follows the tasks list, not the chat.

### II. Test-First (NON-NEGOTIABLE)
Tests are written and reviewed before implementation. The repo's Vitest and Playwright suites are the gate: a feature is not done until its tests pass in CI.

### III. Domain Correctness
Legality validation and format rules (Magic: The Gathering, Pokémon) must be accurate against published rulesets. When a rules question is ambiguous, the spec records the source of truth and the tests encode it.

### IV. Small Diffs
Every change is the smallest complete change. No speculative flexibility, no scaffolding for features no spec asked for.

## Development Workflow

- Spec-kit flow (constitution → specify → plan → tasks → implement → converge) governs greenfield features; `/speckit.converge` verifies code against the spec, append-only.
- Session-level harness and UI rules live in AGENTS.md and are not restated here.
- One artifact reviewed before the next command runs.

## Governance

This constitution governs spec-kit feature work in this repository; AGENTS.md remains the harness/session rulebook. Amendments require a rationale and a version bump. PRs for feature work must reference the spec that authorized them.

**Version**: 1.0.0 | **Ratified**: 2026-12-31 | **Last Amended**: 2026-12-31
