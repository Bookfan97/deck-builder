# When and how many subtasks run in parallel?

Type: grilling
Status: resolved
Blocked by: 04, 05, 07

## Question

Given the vehicle, ordering convention, and branch topology: does the orchestrator run independent unblocked subtasks concurrently, with what cap, and how does it avoid or handle file-level conflicts between concurrent subtasks?

## Answer

Resolved 2026-11-10. **Decision delegated** (the user said "use best judgment").

- **Yes, run concurrently:** every subtask that is dispatchable at the same moment (all its in-epic blockers merge-ready, per the run plan) is dispatched together, up to the cap. The orchestrator re-evaluates each time a worker finishes and fills free slots in run-plan order.
- **Cap: 3 concurrent workers by default**, overridable per run (e.g. `--parallel N`; `1` means fully serial).
  - The `delegate_task` concurrency limit is unpublished (UNCONFIRMED).
  - Each worker nests up to two foreground stage Agents, and code-review fans out further, so provider rate limits and running-app resources bind well before any T3 limit.
  - 3 keeps it observable in the T3 sidebar.
- **Preventing conflicts:**
  1. Only subtasks the run plan marks *independent* run together. Ambiguous pairs are already serialized by 'How are dependencies...'.
  2. Before dispatching two independent siblings together, the orchestrator compares the areas each subtask names (files, modules, routes, schemas, migrations, shared config). If they obviously overlap, it adds an `inferred: shared area` edge to the run plan (oldest first) and notes it there.
  3. Migrations, lockfile/dependency bumps and shared config count as overlapping with each other by default.
- **Running-app isolation for verify:** each worker gets a slot number in its brief. It must run the app on a port derived from that slot (or a free port), and it never stops processes it didn't start. If the project can't run two instances at once (fixed port, single local DB), the orchestrator detects that in pre-flight from the run instructions/AGENTS.md and **serializes the verify stage only**: one worker verifies at a time, and the others wait at that point.
- **Handling conflicts that still happen:** siblings live on separate branches, so nothing breaks during the run. At run end the orchestrator runs `git merge-tree` between each pair of sibling branches that share a base, and lists any textual conflicts in the rollup with the suggested merge order. It doesn't fix them: resolving a conflict means editing an already merge-ready PR.
- **The epic-level `/sync`** always runs last, alone.
