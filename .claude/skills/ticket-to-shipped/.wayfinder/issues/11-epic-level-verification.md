# Does the run check the integrated result of all subtasks?

Type: grilling
Status: resolved
Blocked by: 07, 08

## Question

Once every subtask reaches an outcome, does anything check the combined result (all merge-ready branches together), or does the run trust per-subtask verify? If it checks, on what branch, with what checks, and what happens on failure?

## Answer

Resolved 2026-11-10. **Decision delegated** (the user said "use best judgment").

- **Yes, an integration check runs before `/sync` and the rollup.** It is skipped when the run produced fewer than two merge-ready subtasks.
- **Where:** a throwaway local branch `def-<epic>-integration-check`, built by merging every merge-ready subtask branch onto the default branch. It is never pushed and never gets a PR. It runs in one extra `delegate_task` worktree worker.
- **What runs:** the required test suite, lint and typecheck, then one `/check verify` pass against the **epic's** own acceptance criteria and description (not the subtasks').
- **On failure:** subtask states don't change. Every subtask was verified on its own branch, and the failure is an interaction between them. The rollup reports it (which check, which subtasks it implicates), and the orchestrator files one follow-up ticket in the same team. It doesn't attempt a fix, since that would mean editing merge-ready PRs.
- **Merge conflicts** while composing the branch are the same conflicts the `git merge-tree` step in 'When and how many subtasks run in parallel?' finds. They go in the rollup, and the integration check runs on whatever merges cleanly, noting what it left out.
