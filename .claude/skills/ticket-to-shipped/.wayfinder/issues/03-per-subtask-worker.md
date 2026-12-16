# Should each subtask be delegated to ticket-to-shipped as-is, or run by the orchestrator's own stage sequence?

Type: grilling
Status: resolved
Blocked by: 01

## Question

Does epic-to-shipped compose ticket-to-shipped unchanged as the per-subtask worker (and so wrap it), fork its stages into its own per-subtask sequence (and so replace or diverge from it), or require changes to ticket-to-shipped (e.g. a non-interactive mode, removing its own tree walk)? Decide the relationship between the two skills.

## Answer

Resolved by grilling, 2026-11-10. User goal: the run proceeds automatically until the epic is complete.

- **Relationship: extract, don't wrap or fork.** ticket-to-shipped can't be used unchanged: it is `disable-model-invocation`, its context boundaries depend on `/handoff` (also `disable-model-invocation`) and `/clear` (built-in, not model-callable), and it forbids isolated subagents. Its per-ticket Stages 1–6 move into a shared reference, e.g. `ticket-to-shipped/references/node-pipeline.md`. ticket-to-shipped stays user-only and keeps its `/handoff` + `/clear` boundaries. epic-to-shipped follows the same pipeline and replaces each boundary with "start a fresh worker context". This change to ticket-to-shipped is part of the handoff work.
- **Ownership of tracker writes:** the orchestrator claims each subtask in dim *before* dispatch (dim claims are non-exclusive, so only the orchestrator can prevent double dispatch), owns every state transition, and owns the epic and its rollups. The worker only posts progress comments on its own subtask.
- **Worker result contract:** the worker returns a fixed shape: `{ticket, outcome: merge-ready | blocked | needs-human | failed, pr_url?, branch, checks_run, summary, open_questions[], follow_up_tickets[]}`. The orchestrator branches on `outcome` with no human reading the result.
- **/sync moves to the orchestrator:** one `/sync` per run over the combined changes, not per subtask. This avoids AGENTS.md collisions across sibling PRs. The cost is that per-subtask PRs carry no doc updates.
- **Vocabulary:** epic, subtask, run, orchestrator, worker, per-subtask pipeline, worker result, outcome, merge-ready. Recorded in `../GLOSSARY.md`.
- **Scope:** epics are one level deep. A subtask that has its own children is routed to the human (see Out of scope on the map).

Left to other tickets: whether stages get separate worker contexts ('Which execution vehicle runs each subtask?'), and how needs-human outcomes and questions reach the user ('When does the run stop for the human...').
