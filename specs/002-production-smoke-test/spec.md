# Feature Specification: Production Smoke Test Against the Live URL

**Feature Branch**: `002-production-smoke-test`

**Created**: 2026-12-31

**Status**: Draft

**Input**: User description: "NDA-306 — drive the real production site end to end: home, catalog search (MTG + Pokémon), deck build → save → edit → share, affiliate CTA, dark mode, mobile viewport. Capture evidence. Ready when: every path passes or failures are filed as bugs."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Operator runs the full path sweep (P1)

The operator (or an agent session) walks every named path on the live production URL, records pass/fail with evidence (screenshots, response codes, console errors), and files a Linear bug for each failure.

**Why this priority**: This is the entire feature — it gates launch (NDA-281).

**Independent Test**: Run the sweep checklist once; every line has a verdict and evidence link; failures have Linear issues.

**Acceptance Scenarios**:

1. Given the production URL, when the sweep runs, then home, catalog search (MTG and Pokémon), deck build → save → edit → share, affiliate CTA, dark mode, and mobile viewport are each exercised.
2. Given a failing path, when the sweep records it, then a bug exists in Linear with repro steps and evidence.

### User Story 2 - Evidence pack for launch sign-off (P2)

The results compile into a single evidence artifact (report) that NDA-281's "full smoke test passes" criterion can point at.

**Independent Test**: The report exists, links evidence per path, and states an overall verdict.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The sweep MUST cover: home; catalog search for MTG and Pokémon; deck build; save; edit; share (share URL opens correctly for a signed-out visitor); affiliate CTA (click-through + disclosure visible); dark mode toggle; mobile viewport (real device-width, not just responsive resize).
- **FR-002**: Each path MUST capture evidence: screenshot or response status, plus browser console/network errors where relevant.
- **FR-003**: Every failure MUST be filed as a Linear issue in the Deck Builder project with repro steps and evidence, then linked from the report.
- **FR-004**: The sweep MUST run against the live production URL only — not preview or local (this is the point of NDA-306).
- **FR-005**: Results MUST compile into one report (markdown, committed or linked) with per-path verdicts and an overall pass/fail.

### Key Entities

- **Sweep run**: one execution of the checklist against a production deploy; contains per-path results.
- **Path result**: path name, verdict (pass/fail), evidence link, bug link if failed.

## Success Criteria *(mandatory)*

- **SC-001**: Every path in FR-001 has a verdict with evidence.
- **SC-002**: Zero failures without a filed Linear bug.
- **SC-003**: The report's overall verdict is reproducible: a second run on the same deploy reaches the same result.
- **SC-004**: Ready = all paths pass or their bugs are filed (per NDA-306's own definition of done).
