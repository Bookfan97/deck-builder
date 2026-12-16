# How does ticket-to-shipped's OpenSpec linkage and archive step work at epic level?

Type: grilling
Status: resolved
Blocked by: 03, 07, 08

## Question

When the repo uses OpenSpec, who resolves the linked change, how do workers use `tasks.md`, who checks off tasks, and when (if ever) does the run archive the change?

## Answer

Resolved 2026-11-10. **Decision delegated** (the user said "use best judgment").

- **Linkage is resolved once, in pre-flight**, using ticket-to-shipped's Stage 0 rules (an `## OpenSpec change` section in the epic or subtask, falling back to searching `openspec/changes/*/proposal.md`). The orchestrator maps subtasks to `tasks.md` task groups. A mapping it can't make confidently is recorded in the run plan as "no task group". It doesn't stop to ask.
- **Each worker's brief** names the change and its task group. The worker reads `proposal.md`, `design.md` and its own `tasks.md` items as the authoritative scope.
- **Workers do not edit `tasks.md`.** Concurrent sibling branches ticking adjacent checkboxes would conflict on every merge. Instead, the epic-level `/sync` pseudo-subtask ticks off the items of every merge-ready subtask in its own PR. (This diverges from ticket-to-shipped, which ticks per commit. The shared per-subtask pipeline reference makes ticking a caller option.)
- **Never archive during a run.** Archiving folds delta specs into `openspec/specs/` and must follow merged work, but nothing is merged when a run ends. The rollup gives the human the exact `openspec archive "<name>" -y` command to run once every PR has merged.
