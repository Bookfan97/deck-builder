# Which execution vehicle runs each subtask?

Type: grilling
Status: resolved
Blocked by: 01, 03

## Question

Given the capabilities found in 'What can T3 child execution actually do?' and the chosen per-subtask worker, which vehicle runs each subtask: native Agent subagent, T3 `delegate_task` in a worktree, or a separate T3 thread? Include whether different stages (develop vs verify vs code-review) use different vehicles.

## Answer

Resolved 2026-11-10. **Decision delegated**: the user said "use best judgment", so the agent's recommendation was adopted (see the map Notes).

**Probe facts** (a live `delegate_task` child, read-only, this date): it has the Skill tool, and develop, test, check, code-review, sync, debug and architect are all model-invocable. It also has `AskUserQuestion`, native `Agent`, a working dim MCP (`ticketing_list_teams` returned 16 teams), `gh` (authenticated as Bookfan97, repo and workflow scopes), and `delegate_task`, `link_pull_request` and `watch_pull_request`. Parent runtime mode is `full-access`.

**Decision:**
- **One `delegate_task` per subtask is the worker.** Call it with `isolation: 'worktree'`, `mode: 'async'`, `role: 'implementation'`, inherited model and options, and no `runtimeMode` (inherits `full-access`, so permission approvals never stall an unattended run). Each worker gets its own T3 thread the human can open and steer, its own checkout (from the parent commit, which suits any branch topology), and a completion that wakes the orchestrator. The orchestrator calls `orchestrator_capabilities` once per run before the first dispatch.
- **Stages inside a worker:**
  - develop + test run in the worker's own context. It is the only stage that may ask a question (`AskUserQuestion`, which surfaces to the orchestrator through `t3_pending_request`).
  - verify (+ debug) then runs in a **foreground native `Agent`** with no isolation, so it shares the worker's checkout.
  - code-review --fix runs in a second foreground native `Agent` the same way.
  - This keeps ticket-to-shipped's "uncontaminated second read" boundaries: each verify and review context starts from repo state and a short brief, not the build transcript. These Agents can't ask questions. A scope question comes back in their report, and the worker turns it into a `needs-human` worker result.
  - The worker then commits, pushes, opens the PR with `gh`, calls `link_pull_request`, and returns the worker result. It never watches or merges.
- **Rejected:**
  - Native `Agent` as the worker: it can't ask questions, so develop could never surface a decision, and its worktrees branch from the default branch, not HEAD.
  - T3 threads (`t3_thread_launch`): results only come back by polling, they clutter the top-level sidebar, and T3 reserves them for threads the user explicitly asks for.
  - One `delegate_task` per stage: a new delegate can't bind an existing worktree, so the stages couldn't share a checkout.
- **Nesting depth:** orchestrator → worker delegate → stage Agent → code-review's own sub-agents. That fits within native nesting limits, since the delegate is its own top-level session.

Left to other tickets: how many workers run at once and the `delegate_task` concurrency cap (still unconfirmed) go to 'When and how many subtasks run in parallel?'. Who answers a worker's questions goes to 'When does the run stop for the human...'. Per-stage model choice (e.g. a different model for code-review) stays in the Not yet specified section.
