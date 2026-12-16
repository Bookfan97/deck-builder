# Test evidence and discovered work

Read when building the run plan, filling a worker brief, and validating the combined epic.

## Acceptance evidence

Build a compact acceptance matrix from the epic and required subtasks: criterion → owning ticket → observable behavior → automated test or explicit manual check → result and verified head. Include epic criteria that no child currently owns. Prefer repository commands and existing test conventions; do not invent a new test framework by default.

A green existing suite does not prove a new requirement is covered. For changed behavior, inspect the relevant tests and add meaningful coverage where missing. Choose the smallest appropriate level: unit tests for logic, integration tests for service/data contracts, and end-to-end tests for important user journeys or cross-component behavior. Cover relevant failure paths and boundaries, especially permissions, invalid input, retries/idempotency, state transitions and data integrity. Select cases based on the actual change, not a mandatory checklist for every ticket.

For a bug fix, add a regression test and demonstrate it fails for the original defect and passes with the fix when practical. State when reproducing against the original version is infeasible. Do not add assertions that merely mirror implementation details. Documentation-only or reversible low-impact changes may use exact-content/link checks without adding a test suite; record the rationale. Existing equivalent coverage may be reused with evidence.

Run targeted tests during development, plus broader checks when shared infrastructure or interactions are affected. During final composition, exercise at least the epic's complete primary journey and relevant cross-subtask failure paths, not only each worker’s isolated tests. Write missing interaction tests on the epic branch before the final PR. Report each check’s exact command, head SHA, outcome, and relevant failure evidence. Not run, skipped, cancelled and baseline-failing are distinct from pass. Never disable checks, delete meaningful assertions, or broadly refresh snapshots just to turn results green.

Test data, temporary users, databases and ports must be isolated per worker when mutable. If isolation is unavailable, serialize the affected tests/verification stage while independent implementation continues. Clean up only fixtures/processes the run created; do not reset shared or production state. Use existing authorized test access; request missing secrets through the host mechanism.

## Discover, classify, then track

Search existing tickets and run comments before creating one. Attach concrete evidence and reuse an existing ticket rather than creating duplicates. Distinguish:

- **Required for an acceptance criterion or necessary verification:** implement in the current owning ticket if it is a small cohesive addition. If a separate owner/dependency is useful, the orchestrator creates a direct-child task under the same epic, with scope, acceptance criteria and dependencies, updates the ledger/plan, and schedules it under the same completion gate. Do not create grandchildren. A worker reports this requirement to the orchestrator and returns blocked/needs-human if it cannot finish without it; it must not label the current result complete while required behavior is missing.
- **Independent optional improvement or unrelated baseline defect:** reference or create a follow-up outside the epic; continue without silently expanding the epic. A baseline defect necessary for verification follows the recovery protocol, not optional deferral.
- **Unsettled product scope, another repo/team, or access/ownership boundary:** ask for the specific decision or authorization; ticket creation does not grant scope or remove the blocker.

A new required ticket is not permission to defer work. The epic remains incomplete until its acceptance criteria and required tests pass. An optional follow-up must explain why leaving it out does not invalidate any epic criterion or check. Do not turn minor implementation details into ticket bureaucracy.

A useful ticket includes: concrete problem and evidence/reproduction; expected behavior; bounded scope; testable acceptance criteria including relevant tests; explicit `## Blocked by` identifiers where needed; and a link to the originating epic/ticket/run. Never include secrets or rewrite existing descriptions to record run progress. Preserve user-authorized scope and tracker conventions.

If tracker write tools are unavailable, record the complete proposed ticket in the run log or a local artifact and mark it unfiled. Never claim it was created. Required work still blocks completion, but a filing outage alone need not stop implementation that is already clearly authorized. In dry-run mode, only show proposed tickets; make no tracker writes.
