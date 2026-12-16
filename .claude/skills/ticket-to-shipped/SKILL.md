---
name: ticket-to-shipped
description: Take a ticket — or an epic's whole reachable subtree — from a tracker to a merge-ready, closed-out change by composing develop, test, verify, code-review, and sync, clearing context at each boundary. Tracker-agnostic (dim, GitHub, GitLab, local markdown); in a tree run it supervises one worker per node until every node resolves, and a dim epic run can dispatch workers in parallel (--parallel N) after a dry-run plan. Use whenever implementing a ticket end to end, walking an epic's subissues and blockers, running a whole dim epic automatically to one PR, syncing an OpenSpec change, or closing out — the single entry point for driving work to done.
---

**Gate:** enforced — merging happens only through an explicit "full send" or "full stop" grant; nodes close on tracker evidence, never a worker claim.

Five skills, one arc: **develop** builds, **test** covers it, **verify** confirms the running app does it, **code-review** catches what verify can't (second pass on the diff), **sync** folds the result into durable project knowledge. Read each in full before running this; this file defines the seams, how context moves across them, and the tracker/tree/spec mechanics around the outside.

```
resolve ticket → repo context check → OpenSpec change linked? → walk the tree
  single ticket: run the node pipeline below in this session, until the done state
  tree run: you are the project manager — claim → dispatch one worker per node, serially
    worker: [develop + test → /clear → verify/debug → /clear → code-review → sync → commit]
    you:    consume result → verify against the tracker → close comment, state move
    every wake + the bound schedule: one supervision cycle —
      re-read worker threads → continue stalled workers → re-read the tracker
  parent rollup → archive the OpenSpec change if every reachable node is done
```

## Stage 0 — Resolve ticket, repo context, linked OpenSpec change

Read `docs/agents/issue-tracker.md` (written by `/setup-matt-pocock-skills`) for the tracker and how to fetch/claim/comment/close, including its Wayfinding-operations conventions for blocking edges and children. If absent, ask which tracker, or fall back to local markdown under `.scratch/`.

Fetch the named ticket. Confirm the repo and, where the tracker has them, the team/project and done-state before editing.

**Repo context.** Confirm `CONTEXT.md` and `docs/adr/` exist. If either is missing, pause and ask before inventing terminology or scope, unless the ticket is about establishing those docs (`/develop` and `/architect` create them as needed). If `CONTEXT.md` terms conflict with the ticket's wording, stop and ask to reconcile.

**OpenSpec.** If `openspec/config.yaml` exists, look for a linked change before deriving scope from the ticket:

- Check the ticket's (and parent's) description for an `## OpenSpec change` section naming `openspec/changes/<name>`.
- Else search `openspec/changes/*/proposal.md` for the ticket's key (`/feature-plan` writes it back after publishing tickets).
- If found, read `proposal.md`, `design.md`, `tasks.md`; `tasks.md` becomes the authoritative task breakdown. Map tickets/subissues to task groups by title or order; ask if ambiguous.
- Otherwise derive scope from the ticket and subissues.

## Stage 0.5 — Walk the tree as project manager (epics, subissues, blockers)

A plain ticket with no children skips to Stage 1 and runs entirely in this session: no workers, no schedule, until the done state or a genuine human question stops it.

An epic or ticket with subissues is a **supervised dispatch**: each reachable leaf runs in its own fresh-context worker, and you monitor and continue them until every node resolves in the tracker.

- **Order:** depth-first, **one active worker at a time** (serial by design). Start the next reachable, unblocked node as soon as the current one finishes, blocks, or parks on a human question. (Exception: a **dim epic run** dispatches in parallel — see the dim epic mode at the end of this file.)
- **One run branch:** before the first dispatch, create (or on resume adopt) a single run branch from the default branch. Every worker fetches and continues *that* branch, commits per the node pipeline's Stage 6 style, and pushes before returning. A blocked node's committed work stays; the next worker continues from its head. With no remote (local markdown trackers), run nodes in-session, serially, instead of dispatching.
- **Claim, then dispatch:** you claim each node (assign, move to working state) before its worker starts and own every state move; workers only post their own progress comments. A child blocked by something outside this run: move it to the tracker's blocked state if one exists, comment the blocker, continue with the next reachable child.
- **Dispatch** with `delegate_task` (`isolation: 'worktree'`, `mode: 'async'`, `role: 'implementation'`). The task is the node's ticket (id, title, verbatim description, acceptance criteria) plus the run branch and head, tree progress so far, the caller choices below, and this instruction: read [references/node-pipeline.md](references/node-pipeline.md) in full, run Stages 2 through 6's commit on that branch (you own the tracker close comment and every state move), then return exactly one fenced `json` result: `{"node", "status": "done-work | blocked | needs-human", "branch", "head_sha", "checks_run", "summary", "open_questions"}`.
- **When a worker wakes you:** consume its result, then verify before believing it: re-read the node in the tracker and require check evidence supporting `done-work`. Then post its close comment and move it to done. On `blocked`, move to the blocked state (or comment) and start the next reachable child. On `needs-human`, post the question plus the worker's thread link and leave the node claimed while everything else continues. Both keep counting cycles under the supervision loop.
- **No unblocked reachable children left:** move the parent to blocked. **Every reachable child done or explicitly blocked:** the epic is complete; move the parent to done and run the parent rollup.
- Don't expand scope beyond this one repo and tracker parent; work in another repo or team is a new ticket there.

## The per-node pipeline and this skill's choices

Stages 1–6 (claim → develop+test → verify/debug → code-review → sync → commit and close) are defined once in [references/node-pipeline.md](references/node-pipeline.md); it holds the stage judgment, baseline-failure rule, commit style and follow-up-ticket rule. Read it in full. This skill's caller choices:

| Choice | ticket-to-shipped |
|---|---|
| **Boundary A / B** | `/handoff` (what was built, why, anything the next stage should know), then `/clear`. |
| **Tracker writes** | Per `docs/agents/issue-tracker.md`. Single ticket: this session does all of them. Tree run: you claim, post close comments and move every state; workers post only their own progress comments. |
| **Questions** | Single ticket: asked live (`develop` may ask mid-stage). Tree run: workers ask via the host's pending-question mechanism; you answer facts yourself (cite the source) and leave design, product and scope questions pending for the human in the worker's thread, so one parked node never stalls the rest. |
| **Per-ticket `/sync`** | Yes, Stage 5 runs for every node. |
| **OpenSpec ticking** | Yes: if Stage 0 linked a change, tick each `tasks.md` item in the commit that covers it. |
| **Done state** | The tracker's done state. Under a merge grant the ticket stays in its working state through Stage 6 and moves to done only after `full-send` reports the merge; under "full stop" it stays in the working state and the close comment links the ready-to-merge PR. |
| **Merge grant** | None by default: the run ends at Stage 6 with a commit and close-out, no PR. If this invocation explicitly says "full send" or "full stop", then after Stage 6 (after the parent rollup in a tree run) continue with the `full-send` or `full-stop` skill from its step 4 (file the PR), one PR for the whole run. Stage 3 `/verify` and Stage 4 `/code-review` evidence count as its proof (step 2) and feedback (step 3), and the proof must still cover the final diff. Merging happens only through `full-send`'s merge gate and red lines. The final report states whether the run ended merged or ready to merge. |

## Supervision loop (tree runs)

You are the project manager until the tracker resolves the parent; a worker turn is an input, not the end. Durable state is the tracker's comments and the workers' threads. The supervision ledger (per node: worker/thread, last observed thread state, last dispatched continuation and request id, blocked-cycle count, next action, completion evidence) lives in this transcript and is rebuilt from markers and threads after any turn boundary or compaction. Never store secrets.

**Schedule.** After the first dispatch, reuse this run's bound schedule or create one with `schedule_task`, `bindToCurrentThread: true`, `schedule: {type: 'interval', everyMs: 600000}` (the user's cadence wins). Its prompt carries the parent key, this skill's absolute path, the ledger, and the instruction to run one bounded supervision cycle and yield. Record the schedule id. Worker completion and question events still wake you; the schedule only catches a stall that emits no event. It isn't a poll: within a cycle never loop or sleep. Reuse it on resume. Disable with `enabled: false` at close-out; never `delete_scheduled_task`.

**One cycle** (from a worker event or a tick):
1. Re-read every enumerated node in the tracker first; an authoritative change (another owner, human edits) reclassifies it before anything else.
2. Read each waiting worker's thread tail before judging it: one index read for the newest item, then that item's full text, never growing-offset walks from the head. Leave preparing, queued and running workers alone; classify why one waits (child tasks, pending question). Never `task_status` except after a completion event.
3. Worker idle or finished with authorized work remaining and no consumed result: recheck status and queued messages, then send exactly one concrete continuation (`t3_thread_send`, `mode: 'auto'`, a stable request id per node + observed state + action; on uncertain delivery, reconcile history/queue before retrying with the same id). Never send a second continuation against an unchanged state; follow the delegate's `next` rather than polling. A node parked on a question while others advanced gets the current run-branch head and integration notes first, preserving its uncommitted work.
4. Answer routed questions (facts from docs, ADRs, glossary or ticket, with citation; design, product and scope questions stay pending for the human in the worker's thread), then fill the serial slot with the next reachable node and update the ledger.
5. Three cycles with the same failure and no progress: move that node to the blocked state with the reason, stop its continuations until new evidence or input, keep driving the others.

**Resolved means the tracker says so.** Verify against acceptance criteria and tracker state, never a worker's claim or green summary. The run completes when every reachable node is in its done state with supporting checks (or explicitly blocked with a named external blocker) and the parent is done with its rollup posted. Never mark a node done to look complete; never merge without an explicit `full send` / `full stop` grant. Without tracker access, record the limitation instead of claiming closure.

**Close-out.** Everything resolved: disable the schedule (`enabled: false`; deletion is only for orphaned or duplicate schedules), settle each finished worker thread (`t3_thread_organize`, `action: 'settle'`, gated on that node's tracker done state), run the parent rollup and any granted merge step, report evidence and limitations. Only human decisions left: disable the schedule and report exactly what's needed. If the user asks to stop, disable the schedule immediately without settling unfinished workers.

## Definition of done

1. **The tracker says done for every reachable node** with supporting checks, or the node is explicitly blocked with a named external blocker.
2. **The five stages ran in order with clears at the seams**: develop and test, clear, verify or debug, clear, code-review, sync, commit.
3. **Close-out is complete**: schedule disabled (never deleted), finished workers settled against tracker state, parent rollup posted.
4. **Nothing merged without an explicit `full send` grant.**
5. **Evidence and limitations are reported**, including any unreachable tracker.

## Report

- **Result**: each node's tracker state, done with supporting checks or blocked with its named blocker.
- **Changed or checked**: commits and PRs made, tracker moves and close comments posted.
- **Verification**: tracker evidence quoted for each closure, and the check results behind it.
- **Open items**: limitations, blocked nodes, human decisions still required.

## Parent rollup (tree runs only)

Comment a concise rollup on the parent at major checkpoints and once the last reachable child closes. When every reachable node is done or explicitly blocked, and Stage 0 linked an OpenSpec change with every `tasks.md` item checked off, run `openspec archive "<name>" -y` (folds delta specs into `openspec/specs/` and moves the change to `openspec/changes/archive/`). Use `--skip-specs` only for doc-only or pure-infrastructure changes. Never archive while a linked reachable subissue is open; leave a partially-done change active.

## What this skill does not do

It doesn't re-implement any stage's judgment: `/develop` decides when a decision needs `/architect`, `/verify` decides pass/fail, `/code-review` decides what's a real finding. It doesn't create OpenSpec changes (`/feature-plan`) or invent scope beyond the ticket tree. It only sequences the five build skills, walks the tree and linked spec, defines the context-clear points, owns the tracker claim/comment/close calls, and supervises workers until the tracker resolves every node.

## Mode — dim epic run (was /epic-to-shipped)

`/ticket-to-shipped <dim epic id> [--dry-run] [--parallel N] [--model <id>] [--effort <level>]` — take one dim epic all the way to **one merge-ready epic PR**, dispatching a fresh-context T3 worker per subtask **in parallel (default 3)** instead of the serial tree walk above. Run vocabulary is [GLOSSARY.md](GLOSSARY.md); the worker brief template is [references/worker-brief.md](references/worker-brief.md); test-evidence and discovered-work rules are [references/quality-and-discovery.md](references/quality-and-discovery.md); rule design decisions live in `.wayfinder/` — read them when a rule looks surprising. You orchestrate: plan, claim, dispatch, route questions, report — never build a subtask yourself.

**Gate:** enforced — `--dry-run` writes nothing until the plan is shown; only a literal merge grant (never inferred from context) permits a merge; **Done means merged**.

### Hard rules

- **One PR, only after the entire epic is implemented.** Workers never create subtask/draft/stacked PRs; they push reviewed branches for dependency reuse. A partial run creates no PR.
- **Never merge unless this invocation explicitly grants it — never offer to.** No grant → merge-ready is terminal. Grant (`full send`; never inferred) → only the orchestrator merges the single epic PR, via `full-send`'s merge gate and red lines. Workers never merge.
- **The orchestrator owns dim state** (claims, moves, epic, rollups); workers only post progress comments on their own subtask.
- **Never rewrite an epic's or subtask's description** — `ticketing_update_ticket` replaces the whole thing; everything goes in comments.
- **Every comment starts with** `**epic-to-shipped** · run <run-id> · <event>`; run id `<epic id>-<UTC yyyymmddHHMM>`; events `run plan`, `claimed`, `progress`, `branch-ready`, `awaiting-checks`, `merge-ready`, `merged`, `needs-human`, `blocked`, `failed`, `rollup` — resume depends on these markers.
- **One repo, one epic, one level.** Subtasks with children, or work in another repo/team → reported, never expanded.
- **T3 mechanics:** `orchestrator_capabilities` once before the first dispatch (a later `--model`/`--effort` check reuses it). Never poll a running worker (`task_status` only after its completion wakes you); follow the tool's `next`; no background-wait, sleep or watcher; unneeded workers → `task_cancel`.

### P1. Pre-flight (before any dispatch)

Resolve the epic (`ticketing_get_ticket`); enumerate every subtask by paging `ticketing_list_tickets` (`include_description`, `include_assignees`, until `next_cursor` is null, keep `parent_id == epic id`) and read each full description and comments first — list rows miss run context. Identify the driver: `git config user.email` against `ticketing_list_users`, ask once if no single match. Repo state: clean checkout at the default branch; on resume preserve owned run branches and uncommitted recovery work — never reset a run checkout. Repo-context check per Stage 0. Read all epic comments: an earlier `run plan` marker means resume (below); non-marker comments may carry context the description defers to → condense into an epic context note for every worker brief. Resolve the linked OpenSpec change per Stage 0 and map subtasks to `tasks.md` groups. Run the required test/lint/typecheck once on the baseline (`--dry-run`: inspect only, mark checks planned/unverified) — a failure blocking every subtask → recovery first; unrelated → record baseline SHA and evidence, continue. Ask "can the app run twice at once?" — fixed port or single local DB → **serial verify** (one worker in verify at a time; development and review still run concurrently).

### P2. Run plan (posted on the epic; with `--dry-run`: shown in chat, then stop)

**Eligibility:** Backlog/Todo → dispatchable; Needs Planning → readiness check, proceed if requirements settled, else request the missing decision; Done/Cancelled → excluded; In Progress outside this run → its owner keeps it, never taken over; subtasks with children → human; superseded/duplicate scope → report the pairs, dispatch neither (picking one is the human's).

**Edges**, source priority: the subtask's own `## Blocked by`, then the epic's blocked-by table, then your inference. Two unedged subtasks touching the same files/modules/routes/schemas, or both touching migrations, lockfiles or shared config → add an `inferred: shared area` edge. Cycles: correct an evidenced mistaken inference (record why), never discard a real dependency; genuine cycle → sequencing plan or the one precise scope question. Every edge records `declared` or `inferred: <why>`.

**Branches** (no subtask PRs): independent workers start from the recorded default baseline SHA, dependents from their completed blocker branch; branches `def-<id>-<slug>`; final epic branch `def-<epic>-epic`, its only PR targeting the default branch. Record each worker's full base SHA at dispatch — it is the review fixed point.

**Quality plan:** acceptance matrix with owners and test/verification plans per [quality-and-discovery.md](references/quality-and-discovery.md). Post the plan (dispatch order, edges and origins, bases, skips and why, OpenSpec mapping, baseline notes, parallel cap; on resume: which run it resumes) and move the epic to In Progress.

### P3. Dispatch loop (parallel)

Keep up to N slots full (default 3; `1` = the serial walk): on every event, start all ready tickets that fit — never dispatch one and wait while other slots and independent work exist; a worker awaiting a human question doesn't consume a slot. Claim then dispatch: re-read and reclassify if state changed since the plan (never steal a live claim), `ticketing_add_assignee` + `change_status` → In Progress, re-read to confirm, then `delegate_task` (`isolation: 'worktree'`, `mode: 'async'`, `role: 'implementation'`, `target` only from `--model`/`--effort`) with the [worker-brief](references/worker-brief.md) template rendered field by field — description verbatim, no inapplicable clauses. Post `claimed` with the worker's thread link, `childThreadId`, branch and base.

On each worker wake-up: **pending question** → answer yourself only for facts (docs, ADRs, glossary, epic, subtask) with the citation; design/product/scope questions stay for the human in the worker's thread (`needs-human` + push notification), dependents wait, everything else continues. **Finished** → parse its single fenced `json` result, check ticket/branch/SHA against the plan, and **validate before accepting**: remote branch resolves to the reported head, base heads match the assignment, acceptance evidence present — not just the outcome string. Then per outcome: `branch-ready` → post markers (branch, base/head, checks, evidence), dependents may queue; `blocked` → post evidence + recovery next action, continue independent work; `failed` → post stage/error/branch, diagnose below.

### P4. Recovery

A blocker or failure is a scheduling input, not a terminal outcome (`--dry-run`: read-only investigation, proposed recovery only). Read the actual error, findings, diff and checks — prerequisite within the epic → prioritize it and reuse its pushed work, unblock dependents at its verified branch; technical failure → changed, evidenced retry (one for an identified transient; two attempts reproducing the same failure with no new evidence → stop and ask for the concrete missing input — no spinning, no identical workers); planning label or stale state → inspect docs, ADRs and implementation evidence, never take over another run's claim; human/access boundary → request the specific decision, secret (host's secret mechanism), permission or owner handoff, and keep every independent ready ticket working. Changed prerequisite head after a dependent started → mark its evidence stale, coordinate/stop affected workers, incorporate and reverify — never compose stale and repaired variants assuming prior greens hold. Per recovery record: ticket, failure signature, cause, changed input, attempt number, branch/head, and the check proving recovery.

### P5. Supervision, gates, one epic PR, rollup

The supervision loop above runs unchanged with dim markers plus worker threads as the ledger source. Subtask readiness = the worker's verified/reviewed branch head and local checks plus only pre-flight's evidenced baseline exceptions; hosted gates run on the single final epic PR, never an early one. **Completion gate before leaving the dispatch loop:** reconcile every ledger row against the full pre-flight child list — each child branch-ready/complete, explicitly skipped with reason, failed, needs-human, or blocked with a named unsatisfied dependency; an unexplained leftover is a scheduler defect, not permission to finish.

Before any PR: re-enumerate direct children (new required work returns to planning); every required child branch-ready or evidenced implemented, else unfinished work — recover, never silently shrink scope. Dispatch an integration worker to compose all heads in dependency order onto the fetched default as `def-<epic>-epic` (even one subtask needs an epic-level acceptance check); then `sync` once against the combined diff (tick only verified OpenSpec tasks; `NOTHING_TO_SYNC` is valid); then the final gate on the combined branch: tests/lint/typecheck + epic acceptance verification + fresh review of the entire diff at the final head — no earlier evidence attached to a changed head.

Only now open **one** PR titled with the epic key and resulting behavior (call `link_pull_request` as the next tool call); body: every included subtask and source head, combined changes, acceptance and check results, baseline exceptions, unapplied judgement calls. Pending gates → epic `awaiting-checks`: `watch_pull_request`, end turn, resume on the event — never poll. Promote to `merge-ready` only when gates pass at the final verified head; a failed gate → recovery on the same branch/PR, never a replacement PR. Under a grant only: review-bot findings verified against the source (real → recovery, false → dismissed with reason via `leaving-pr-comments`; human change requests → `needs-human`), then merge via `full-send`'s gate at the final head, post `merged`, move epic and included subtasks to Done, archive the linked OpenSpec change per the parent-rollup rule, post the rollup (child count reconciled to every disposition, branches/SHAs, PR, acceptance/check results, sync result, blocked/failed with worker links). Keep epic and subtasks In Progress until the merge is observed.

**Resume:** no local state file — dim markers and worker threads are the whole state (schedule included). Rebuild the ledger, resolve each subtask's latest outcome marker (`branch-ready` → verify the branch exists and reuse, don't rebuild; legacy `merge-ready`/`awaiting-checks` → read the old result and reuse if valid, never redispatch just to wait for hosted checks; epic `merged` → bookkeeping only; `claimed` no outcome → read the thread: working → adopt, completed → consume first; `blocked`/`failed` → recovery evidence, changed attempt only), keep declared edges, recompute inferred ones, post a new `run plan` naming the resumed run.

### Dim epic report

- **Result**: epic state, PR link with gate status, whether this invocation grants merge.
- **Changed or checked**: required subtasks completed (n of required), tracker moves made.
- **Verification**: per-subtask worker results and hosted gate statuses, quoted, not summarized away.
- **Open items**: blocked subtasks with blockers, pending recoveries, human actions left (merge, tracker Done).
