# Does the orchestrator choose model and effort per subtask or stage?

Type: grilling
Status: resolved
Blocked by: 04

## Question

Do workers and stage Agents inherit the orchestrator's model/effort, or does the run pick per subtask (by size, label) or per stage (e.g. a different model for code-review)?

## Answer

Resolved 2026-11-10. **Decision delegated** (the user said "use best judgment").

- **Inherit by default:** the worker `delegate_task` omits `target.model` and `options`. That's the cheapest choice to reason about, and it follows T3's rule of never switching models unasked.
- **No per-subtask heuristics.** The dim MCP can't read labels, so label-driven routing isn't possible, and size-guessing is unreliable.
- **Run-level overrides only:** `--model <id>` and `--effort <level>` apply to every worker. The orchestrator calls `orchestrator_capabilities` once to validate them. An unavailable model is reported, never silently substituted.
- **Per-stage:** the orchestrator adds nothing. code-review's own model options already cover the "different model gives an independent read" case, so the worker invokes `/code-review --fix` with its defaults, and any repo-level preference lives in that skill.
