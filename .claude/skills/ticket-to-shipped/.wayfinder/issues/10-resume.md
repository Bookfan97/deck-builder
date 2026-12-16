# How does a run survive its session ending, and where does its state live?

Type: grilling
Status: resolved
Blocked by: 04, 06, 07, 09

## Question

If the orchestrator's session ends mid-epic, or a run ends with subtasks waiting on the human, how does the next invocation pick up: where does run state live, and how is each subtask's prior outcome treated?

## Answer

Resolved 2026-11-10. **Decision delegated** (the user said "use best judgment").

- **State lives in dim, no local run file.** The marker comments from the dim protocol (`run plan`, `claimed` with the worker's T3 thread id, `merge-ready`, `needs-human`, `blocked`, `failed`) are the run log. The worktrees and orchestrator checkout may not survive, but dim does, and the human can read it.
- **Resume is just re-invoking** epic-to-shipped on the same epic. Pre-flight reads the latest `run plan` and each subtask's latest marker, then:
  - **merge-ready:** skip it. Its branch stays the base for dependents. If `gh` shows the PR merged, dependents base on the default branch instead.
  - **needs-human:** `t3_thread_read` the recorded worker thread. If the worker has since finished, take its worker result. If it's still pending, leave it and keep waiting.
  - **claimed with no terminal marker** (the session died): if the worker thread is still working, adopt it. Otherwise dispatch a fresh worker that continues from the subtask's pushed branch if one exists, or starts clean if not.
  - **blocked:** re-check its blockers and dispatch it if they're now satisfied.
  - **failed:** dispatch it again. Resuming is a deliberate human act, so it counts as permission to retry.
- **Push checkpoints:** to make continuation possible, the worker pushes its branch after develop+test and after code-review. These are WIP commits on its own branch, with no PR until merge-ready.
- **Run plan:** a resume posts a new `run plan` comment that names the run it resumes. Declared edges are kept, and inferred edges are recomputed.
- **Keeping the orchestrator alive:** while a run is live, the orchestrator uses `t3_background_wait` so its thread keeps showing as working.
