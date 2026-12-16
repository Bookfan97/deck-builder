# Map: epic-to-shipped

Type: map (wayfinder:map)

## Destination

Maintain the design and skill for an orchestrator that completes every required subtask, works through technical blockers, validates the integrated epic, and opens one final merge-ready epic PR without merging. Independent work runs in parallel; a genuine human/access boundary preserves an unfinished continuation rather than claiming success.

## Notes

- Domain: Claude Code skills + the dim ticketing MCP (`mcp__dim__ticketing_*`), running inside T3 Code (`delegate_task`, worktrees, threads available). Claude-only by default.
- Closest existing skill: `~/.claude/skills/ticket-to-shipped/SKILL.md` (per-ticket develop→test→verify→code-review→sync, already walks epic subtrees but relies on manual `/handoff` + `/clear`). Read it before any ticket. Gap this skill fills: automated fresh-context-per-subtask orchestration, optionally parallel.
- Standing rule: PRs are only merged with the user's explicit permission. The skill stops at merge-ready.
- Tracker: local markdown. Tickets in `issues/NN-<slug>.md` with `Type:`, `Status:` (open/claimed/resolved), `Blocked by:` lines. Research findings in `research/<name>.md` (no git repo here, so no research branches).
- Resolve grilling tickets with the `grilling` + `domain-modeling` skills. Vocabulary lives in `../GLOSSARY.md`; use its terms.
- Standing preference (2026-11-10): on grilling tickets the user delegates to the agent's best judgment. Still present each round with recommendations, then adopt them unless the user objects. Record that the decision was delegated in the ticket's Answer.
- Standing goal: a run proceeds automatically until the epic is complete. The human is pulled in only when something genuinely needs them.
- Execution amendment (2026-11-12): the user explicitly requests updating the skill in this map. Implement the resolved amendment in SKILL.md and its worker contract. The newest resolved amendment supersedes older conflicting decisions; older tickets remain historical.

## Decisions so far

<!-- one line per resolved ticket: [title](issues/NN-slug.md): gist -->

- [What can T3 child execution actually do?](issues/01-t3-child-execution-capabilities.md): native `Agent` children can't ask the human questions (permission prompts only) and their worktrees branch from the default branch. `delegate_task` children can ask questions, branch from the parent's commit and run in the background. T3 threads are full threads the human can steer. No child can call user-only `ticket-to-shipped`. PRs go through `gh`.
- [How does dim represent epic structure, ordering, dependencies, and workflow states?](issues/02-dim-epic-ordering-and-states.md): no native blocking (convention is a "Blocked by" text section), subtasks have no order and come from a `parent_id` scan, states run Needs Planning/Backlog/Todo/In Progress/Done/Cancelled with no review or blocked state, claims are non-exclusive multi-assignee, and `create_github_branch` doesn't link a ticket.
- [Should each subtask be delegated to ticket-to-shipped as-is, or run by the orchestrator's own stage sequence?](issues/03-per-subtask-worker.md): extract ticket-to-shipped's per-ticket stages into a shared pipeline reference that both skills follow. The orchestrator claims subtasks and owns dim state and the epic; workers only comment and return a fixed worker result. `/sync` runs once per run, not per subtask.
- [Which execution vehicle runs each subtask?](issues/04-execution-vehicle.md): one async `delegate_task` in its own worktree per subtask is the worker. Develop + test run in it (the only stage that may ask a question). verify/debug and code-review --fix each run in a fresh foreground native `Agent` sharing that checkout. The worker opens and links the PR, then returns its worker result.
- [How are dependencies between an epic's subtasks expressed and read?](issues/05-subtask-ordering-convention.md): read each subtask's `## Blocked by` section, then the epic's sequencing table. Otherwise infer a run plan, posted on the epic. When unsure, assume a dependency. Backlog/Todo are dispatchable, and cycles go to the human.
- [What is the dim state and comment protocol for a subtask's lifecycle?](issues/06-dim-state-protocol.md): every comment carries a marker. Claim = assign + In Progress. Merge-ready stays In Progress with a PR comment (Done is the human's, after merge). Blocked and failed go back to Todo. The epic goes In Progress at run start and never Done.
- [What branch and PR topology does an epic run produce?](issues/07-branch-pr-topology.md): one stacked PR per subtask that follows the run plan. A subtask with several blockers merges the extra blocker branches into its own branch. `/sync` is a final stacked PR.
- [When does the run stop for the human, and how do child questions reach them?](issues/09-human-in-the-loop-routing.md): only pre-flight can stop the whole run. Worker questions stay pending in the worker's thread (the orchestrator answers only facts it can cite from docs), with a push notification. Everything else keeps going, and nothing retries automatically.
- [When and how many subtasks run in parallel?](issues/08-parallelism-policy.md): independent ready subtasks run together, 3 by default (`--parallel N`). Obviously overlapping areas are serialized. Each worker runs the app on its own port, or verify is serialized. Pairwise `git merge-tree` results go in the rollup.
- [How does a run survive its session ending, and where does its state live?](issues/10-resume.md): no local file. dim marker comments are the run log, and resuming means re-invoking on the same epic. Workers push after develop+test and after review, so a new worker can continue a branch.
- [Does the run check the integrated result of all subtasks?](issues/11-epic-level-verification.md): yes. A throwaway local composed branch gets the tests, lint, typecheck and an epic-level `/check verify` before `/sync`. Failures go in the rollup and a follow-up ticket, with no fixes.
- [How does ticket-to-shipped's OpenSpec linkage and archive step work at epic level?](issues/12-openspec-handling.md): linkage is resolved once in pre-flight, and workers get their task group as scope. Only the `/sync` PR ticks `tasks.md`. Never archive in a run; the rollup gives the command.
- [Does the orchestrator choose model and effort per subtask or stage?](issues/13-model-effort-per-subtask.md): inherit by default, with run-level `--model`/`--effort` overrides only. code-review's own options handle independent-model review.
- [What does the final rollup on the epic and to the user contain?](issues/14-epic-rollup-report.md): one report in two places (epic comment and chat): counts, merge-order PR table, waiting-on-you, blocked/failed, integration check, conflicts, follow-ups, docs/OpenSpec, skipped. It ends with one next action and never offers to merge.

- [How does the run work through blockers until the entire epic is complete?](issues/15-blocker-recovery-and-completion.md): evidence-driven recovery removes technical prerequisites, retries changed attempts, preserves parallel work and continuation, and publishes one epic PR only after whole-epic validation. Supersedes older no-retry, partial-stop and per-subtask PR decisions.

- [What test evidence and discovered tickets are required to complete an epic?](issues/16-test-evidence-and-discovered-work.md): map every acceptance criterion to evidence, write missing behavioral/regression/interaction tests, and schedule required discoveries inside the epic instead of deferring them as optional follow-ups.

- [How are resumed branches, changing prerequisites and claims kept consistent?](issues/17-resume-and-evidence-consistency.md): reuse recovery branches, invalidate affected dependent evidence after upstream changes, recheck nonexclusive claims, and keep dry-run tests read-only.

## Not yet specified

_Empty: the way to the destination is clear._

Handoff done 2026-11-10: the shared pipeline is in `ticket-to-shipped/references/node-pipeline.md` (ticket-to-shipped now points to it), plus `../SKILL.md` and `../references/worker-brief.md`. A read-only dry run on DEF-3663 led to four amendments (recorded in [How are dependencies between an epic's subtasks expressed and read?](issues/05-subtask-ordering-convention.md)). The live smoke run completed with three legacy subtask PRs; later user amendments require one final epic PR. See the blocker-recovery amendment for the current completion contract.

## Out of scope

- Creating or planning epics: that's `/feature-plan` / `/codebase-to-epics`.
- Merging PRs: always the user's call.
- Epics spanning multiple repos or dim teams.
- Nested epics (subtasks with their own children): epics are one level deep, and such a subtask is routed to the human. Ruled in [Should each subtask be delegated to ticket-to-shipped as-is...](issues/03-per-subtask-worker.md).
- Acting on PR review feedback after merge-ready (fix-ups, restacking): the destination stops at merge-ready. Ruled in [What branch and PR topology does an epic run produce?](issues/07-branch-pr-topology.md).
