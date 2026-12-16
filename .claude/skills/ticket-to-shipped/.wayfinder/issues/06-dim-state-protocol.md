# What is the dim state and comment protocol for a subtask's lifecycle?

Type: grilling
Status: resolved
Blocked by: 02

## Question

Map each lifecycle point to a concrete dim action: claim (assignee and/or state), in progress, PR open / ready to merge (since the skill never merges, which state is terminal for it), blocked, failed. Also: what comments go on the subtask and on the epic, and when the epic itself changes state.

## Answer

Resolved 2026-11-10. **Decision delegated** (the user said "use best judgment"). Who writes what follows 'Should each subtask be delegated to ticket-to-shipped as-is...': the orchestrator owns every state change and the epic, and the worker only comments on its own subtask.

**Marker:** every comment the skill posts starts with `**epic-to-shipped** · run <run-id> · <event>`, so a later run (or resume) can parse what happened.

| Lifecycle point | Who | dim action |
|---|---|---|
| Run start | orchestrator | Epic: move Needs Planning/Backlog/Todo → In Progress. Post the `run plan` comment (order, edges and where each came from, skipped subtasks and why). |
| Claim (at dispatch) | orchestrator | Re-read the subtask first and abort the claim if its state or assignees changed. Then `add_assignee` the dev driving the run (the API key's owner), `change_status` → In Progress, and post a `claimed` comment naming the worker's T3 thread. |
| Progress | worker | `progress` comments after develop+test, after verify, after code-review: what changed, what was checked. |
| Merge-ready | orchestrator | **Stays In Progress.** Post a `merge-ready` comment: PR link, base branch, checks run. Done means merged and is the human's move, because dim has no review state and Done-before-merge has already misled (the DEF-3663 comment). |
| Blocked (external, or blocker failed) | orchestrator | Move back to Todo, remove the assignee only if this run added it, and post a `blocked` comment naming the blocker. |
| Needs human | orchestrator | Stays In Progress and assigned (the human it waits on is the assignee). Post a `needs-human` comment with the question and a link to the worker thread. |
| Failed | orchestrator | Move back to Todo, keep the assignee, and post a `failed` comment: stage, error summary, pushed branch if any. Dependents become blocked. |
| Run end | orchestrator | Epic **stays In Progress** (never Done; that follows the merges). Post the `rollup` comment. No per-subtask chatter on the epic between the plan and the rollup. |

- **Commits:** ticket-to-shipped's footer, `Ticket: DEF-<id> (<short label>)` / `Status: In Progress`.
- **Follow-up tickets** a worker discovers: the worker creates them through dim under the same team, not parented to the epic (the run doesn't grow its own scope), and lists them in its worker result. The rollup surfaces them.
