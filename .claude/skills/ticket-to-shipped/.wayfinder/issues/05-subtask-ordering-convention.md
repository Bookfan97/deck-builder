# How are dependencies between an epic's subtasks expressed and read?

Type: grilling
Status: resolved
Blocked by: 02

## Question

Given what dim natively supports, how does the orchestrator decide subtask order: native relation (if any), a `Blocked by:` line convention in descriptions, labels, subtask order alone, or inferred by the orchestrator? And what does it do when the convention is absent on an epic someone else wrote?

## Answer

Resolved 2026-11-10. **Decision delegated** (the user said "use best judgment").

- **Sources, in priority order:**
  1. A `## Blocked by` section in the subtask's own description (the convention already used in practice, e.g. DEF-3919).
  2. A blocked-by or sequencing table or list in the epic description (e.g. DEF-3663's "Slice / Blocked by" table and its "Build sequencing" list).
  3. Otherwise, inference by the orchestrator from the subtasks' text.
  - dim has no native relation, and subtask creation order is not treated as meaningful on its own.
- **Reading entries:** `DEF-<n>` or a bare id resolves directly. A title or slice name ("Slice 0 (instrumentation)") resolves to a sibling by title match. An entry that matches nothing, or matches several siblings, counts as **ambiguous**.
- **Blockers outside the epic:** satisfied if Done or Cancelled. Any other state makes the subtask **externally blocked**: it isn't dispatched, it's reported, and the run goes on with the rest.
- **When the convention is absent or ambiguous:** the run is automatic, so it doesn't stop to ask. The orchestrator builds a **run plan**, a dependency graph inferred from the subtasks' text. Every edge records where it came from (declared or inferred). It posts the run plan as a comment on the epic before any dispatch. When it can't tell whether two subtasks are independent, it **assumes a dependency** (oldest-created first). Only subtasks known to be independent ever run concurrently. It never rewrites someone else's epic or subtask descriptions (`update_ticket` replaces the whole description).
- **Eligibility:** dispatchable states are Backlog and Todo. Skipped and reported: Needs Planning (not ready to build), Done and Cancelled (finished), In Progress assigned to someone other than the run's dev (someone else owns it). A subtask with its own children is routed to the human (Out of scope on the map).
- **Cycles:** subtasks in a dependency cycle are not dispatched and are reported as needing a human. Everything outside the cycle proceeds.

## Amendment (2026-11-10, read-only dry run on DEF-3663)

The dry run found four gaps. They're amended in `../SKILL.md`:
- **In Progress outside this run** (any assignee, no run marker) is never taken over. Its dependents treat it as an unfinished external blocker. DEF-3663 has 8 of these, including Slice 0 (DEF-3918), which every routing slice waits on.
- **Epic-table labels** (`0`, `1, 2`) resolve through the table's own Slice → Ticket rows, not by title.
- **Epic comments** are read in pre-flight and condensed into an epic context note for every worker. Subtasks the comments or description mark as superseded, and apparent duplicates (DEF-3712–3716 look like an older cut of the routing slices), are reported and not dispatched.
- **`--dry-run`** builds and shows the run plan with zero writes.
