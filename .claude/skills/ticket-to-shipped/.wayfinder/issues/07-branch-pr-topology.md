# What branch and PR topology does an epic run produce?

Type: grilling
Status: resolved
Blocked by: none

## Question

One PR per subtask off the default branch, stacked PRs following dependency order, or a single integration branch per epic (with or without per-subtask PRs into it)? Consider review burden, dependent subtasks needing each other's code before merge, and the never-merge rule.

## Answer

Resolved 2026-11-10. **Decision delegated** (the user said "use best judgment").

The forcing constraint: the run never merges, yet it must continue until the epic is complete. A dependent subtask therefore can't wait for its blocker to land on the default branch. Per-subtask PRs off the default branch would stall every dependency chain. A single integration branch would need PR merges into it, which the skill can't do.

**Decision: stacked PRs that follow the run plan, one PR per subtask.**
- **No in-epic blockers:** the branch is cut from `origin/<default>` and the PR targets the default branch.
- **One unmerged in-epic blocker:** the branch is cut from the blocker's branch and the PR targets the blocker's branch (stacked). When the human merges the blocker, GitHub retargets it.
- **Several unmerged blockers:** the branch is cut from one blocker's branch (the one with the most commits), and the other blockers' branches are `git merge`d into it locally. The PR targets that primary blocker. Its description lists the other PRs it contains and says to "review/merge after #X, #Y".
  - This is ordinary branch composition inside the run's own feature branches. No PR is merged and no shared branch changes, so it respects the merge rule. Flagged so the user can overrule it.
- **Merged blockers:** a blocker that was already merged when the subtask is dispatched counts as part of the default branch.
- **Branch name:** `def-<id>-<slug>`, one per subtask. The worker's `delegate_task` worktree starts from the orchestrator's commit, and the worker then creates its branch from the base the orchestrator names in its brief.
- **The epic-level `/sync`** (once per run) gets the same treatment as a final pseudo-subtask, blocked by every merge-ready subtask. Its PR stacks on top and carries only AGENTS.md/scope/ADR-flag edits. (This settles the 'Epic-level /sync delivery' patch from Not yet specified.)
- **Review burden:** each PR shows only its own subtask's diff against its base, so the human reviews and merges bottom-up. The rollup lists PRs in merge order.
- Handling review feedback after merge-ready (restacking, fix-ups) is beyond the destination: ruled Out of scope on the map.
