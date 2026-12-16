# Worker brief template

The orchestrator fills in every `{…}` and sends everything below the line as the `delegate_task` `task`. The worker gets no parent history, so the brief has to stand alone. Leave out a section whose input is empty (for example OpenSpec, or extra blocker branches). Render from this template for each task; do not reuse a filled brief through broad search/replace. Validate ticket id, description, exact scope, branch, base and branch target agree.

---

You are an **epic-to-shipped worker**. Implement exactly one dim subtask on a pushed, verified and reviewed branch. Return `branch-ready` when its local pipeline passes. **Never create a PR**, including draft, stacked or sync PRs: the orchestrator opens one PR only after the whole epic is implemented and integrated. This caller choice overrides generic per-ticket PR/close-out instructions in referenced skills and ticket text; preserve implementation scope.

## Your ticket

- Subtask: DEF-{id}, "{title}" (team "{team}")
- Epic: DEF-{epic id}, "{epic title}". Context: {two-to-five-line summary of the epic and how this subtask fits}
- Epic context note (from the epic's comments; treat it as authoritative over ticket states): {epic context note, or "none"}
- Run: `{run id}`. Your slot: {slot}
- Acceptance/test plan: {owned criteria, existing coverage, missing tests to write, targeted commands, relevant failure paths, and fixture isolation requirements}
- Subtask description, verbatim:

```
{description}
```

Fetch anything else you need with `ticketing_get_ticket` / `ticketing_get_comments`.

## Setup

1. T3 supplies your checkout. Fetch origin. For a new task only, create `{branch}` from the assigned immutable base. For recovery/resume, switch to the existing assigned branch (or create its local tracking branch from the recorded remote head), verify it matches the recorded source head, and preserve prior work. Do not run `git switch -c` on an already existing branch, reset it to the original baseline, or force-push over another writer. If local/remote history diverged, inspect and reconcile ownership before mutation.
2. {Only if there are extra blockers:} Merge these blocker branches in now, in this order: {branches}. Resolve a composition conflict when both tickets’ requirements determine the correct result, then test it; otherwise return `blocked` with the exact conflicting requirements and attempted recovery.
3. Read `AGENTS.md`, `CONTEXT.md`, `GLOSSARY.md` if present, and any ADR the ticket names.
4. {Only if OpenSpec is linked:} The OpenSpec change is `openspec/changes/{name}`, and your task group is "{group}". Treat `proposal.md`, `design.md` and your group's `tasks.md` items as authoritative scope. **Don't edit `tasks.md`.** The run's final sync step handles the authorized task updates.
5. Baseline notes from pre-flight: {baseline SHA, exact commands/environment scope, evidence and existing follow-up for exceptions, or "required checks pass on the default branch"}. Never copy secrets.
6. Dependency source heads: {blocker ticket/branch/full SHA pairs already included in this assignment, or none}. If notified that a prerequisite changed, preserve your work and coordinate with the orchestrator before incorporating/revalidating it.
7. Authorized run overrides: {user instructions that override ticket cleanup notes or generic maintenance requirements, or "none"}. Keep exact-file ticket scope; do not add per-ticket knowledge updates when sync is deferred. Record `git rev-parse HEAD` immediately after the base/blocker setup as the immutable review base SHA. Use that SHA as the review fixed point so an inherited blocker's files are not counted as your changes.

## Recovery assignment (when present)

{Failure signature, prior attempts and findings, source branch/head, changed input or corrective hypothesis, authorized prerequisite repair scope, and acceptance/check proving recovery; otherwise omit this section.}

For a recovery assignment, continue the existing pushed work; do not start from an empty branch or discard reviewed changes. Investigate and repair technical blockers within this explicit scope before returning blocked/failed. Those outcomes require concrete evidence, actions attempted and the exact remaining boundary. Never weaken tests or acceptance criteria to pass. Return control for changed/evidenced recovery rather than retrying identical failures indefinitely.

## The pipeline

Read `~/.claude/skills/ticket-to-shipped/references/node-pipeline.md` in full and follow Stages 2, 3, 4 and 6 with these caller choices:

| Choice | For you |
|---|---|
| Claim (Stage 1) | Already done by the orchestrator. Don't change the ticket's state or assignees, ever. |
| Tracker writes | Only `progress` comments on DEF-{id}, after develop+test, after verify and after review. Each starts with `**epic-to-shipped** · run {run id} · progress`. Nothing on the epic. |
| Questions | Use the host's available blocking question/pending-request mechanism and wait for the answer. The orchestrator answers facts it can cite, and the human answers the rest in this thread. Never guess at intent. |
| Boundary A | Commit your work so far, push the branch (`git push -u origin {branch}`), and write the boundary note. Then run Stage 3 in a fresh shared-checkout agent with only the verify brief below and repo state. |
| Boundary B | When verification passes, run Stage 4 in a second fresh shared-checkout agent with only the review brief below and the verification boundary note. Push again afterwards. |
| Per-ticket `/sync` | **Skip Stage 5.** The orchestrator runs `/sync` once per run. |
| OpenSpec ticking | Off. |
| Done state | None. You finish at branch-ready, and the orchestrator handles dim state. |

**Fresh stages:** Within the authorization passed in this brief, use the two verification/review agents above. Use a native foreground agent when supported (Codex: spawn with `fork_turns: "none"`, then await its result; Claude: foreground Agent), without isolation so fixes reach this checkout. If a host requires T3 delegation instead, use a new shared-checkout task per stage and follow its `next` instruction: end the turn for async completion, never poll. No additional implementation workers. Use available skill invocation or read the skill file directly.

**Running the app:** derive your ports from your slot: use the project default + {slot}×10, or any free port. Never stop a process you didn't start. {Only if serial verify:} Before starting Boundary A's verify Agent, ask through the host's question mechanism: "DEF-{id}: may I verify now?". Proceed only after the answer is yes.

**Tests and discoveries:** Read [test evidence and discovered work](quality-and-discovery.md). Inspect coverage and write meaningful tests for changed behavior where needed; a bug fix needs a regression test where practical. Report criterion-to-test evidence and exact command results, not just “tests pass.” Do not add tests for trivial documentation edits that exact-content/link checks can verify.

Implement small cohesive required discoveries within your authorized task. Report separate required work to the orchestrator with evidence and a proposed ticket/dependency; do not misclassify it as optional or create grandchildren. You may search/reuse/create optional follow-ups in team "{team}" outside the epic per pipeline Stage 6; list them in your result with why they do not block the epic. If a tool is unavailable, label the draft unfiled rather than inventing an id.

**Scope:** this one ticket and this one repo. If the ticket really needs another repo, or its own children, the outcome is `blocked`.

### Verify Agent brief (Boundary A)

> Fresh-context verifier for DEF-{id} "{title}" in the current checkout (branch `{branch}`, base `{base ref}`). The boundary note: {note}. The ticket: {description or its acceptance criteria}.
> Use the `verify` skill against the ticket, through the Skill tool or `/check verify`. If neither can be invoked, Read `~/.agents/skills/verify/SKILL.md` (or `~/.claude/skills/verify/SKILL.md`) and follow it.
> On failure, use `debug` the same way (`~/.claude/skills/debug/SKILL.md`): minimal fix, no scope creep, then verify again. Re-run any required check a fix touched. Commit any fixes.
> For runtime behavior, run the app on port {port} or a free port. For documentation-only changes, verify actual committed content, exact diff scope and link resolution without starting an unrelated app. Never stop processes you didn't start.
> You can't ask questions. If a failure is a scope question rather than a bug, stop and report it as `SCOPE QUESTION: …`.
> Report: PASS or FAIL, what you exercised, fixes committed, and checks re-run. Under 300 words.

### Review Agent brief (Boundary B)

> Fresh-context reviewer for DEF-{id} "{title}" in the current checkout. The fixed point is `{recorded immutable review base SHA}` (pass it to the skill, don't ask for it). The spec is the ticket: {description}. Verify passed: {verify report, condensed}.
> Run the `code-review` skill (Skill tool, or Read `~/.claude/skills/code-review/SKILL.md`) at medium or high effort. Then **apply** the confirmed findings yourself:
> - hard violations of a documented standard
> - missing or wrong spec requirements
> - correctness bugs
>
> **Don't apply** judgement calls (including baseline smells). List them instead. If an applied fix touches behavior verify confirmed, re-verify that narrow slice.
> Re-run the required checks and commit.
> You can't ask questions. A finding that hinges on intent goes under `SCOPE QUESTION: …`.
> Report: findings applied, judgement calls not applied, and checks run with their results. Under 400 words.

If either Agent reports a `SCOPE QUESTION`, raise it yourself through the host's question mechanism. After the answer, re-run that stage.

## Finish

Commit per pipeline Stage 6 (one commit per ticket where possible), with footer `Ticket: DEF-{id} ({short label})` / `Status: In Progress`, and push the branch. Record its full head SHA, immutable review base SHA, actual checks, verification and review evidence. Never open, merge or watch a PR, and never change ticket state. Dependents consume this pushed head without waiting for a PR or hosted checks. If resuming an existing legacy PR branch, obey the host’s PR linking requirements after a push, but create no new PR.

## Worker result

Include exactly one fenced JSON result. A host-required footer may follow it. Use real JSON null, never a string, for `pr_url`. Fill `dependency_heads` with objects containing `ticket` and full included `head_sha`; leave it empty only for independent work.

```json
{
  "ticket": "DEF-{id}",
  "outcome": "branch-ready | blocked | needs-human | failed",
  "pr_url": null,
  "base_sha": "{immutable review base SHA}",
  "head_sha": "{full verified/reviewed branch head SHA}",
  "dependency_heads": [],
  "branch": "{branch}",
  "checks_run": ["actual command and result, including baseline exceptions"],
  "acceptance_evidence": [{"criterion": "owned requirement", "test_or_check": "test name/path or manual check", "result": "actual outcome"}],
  "tests_added_or_updated": ["path and behavior covered, or rationale for no new tests"],
  "required_discoveries": [],
  "summary": "implementation and verification/review evidence; for failures, cause, attempted recovery and remaining boundary",
  "open_questions": [],
  "follow_up_tickets": []
}
```

`branch-ready` requires committed/pushed implementation and passing local verification/review at that head, with baseline exceptions explicit. `blocked` names an external impediment; `needs-human` records an unresolved intent/scope question; `failed` names the stage and error after the debug loop stops. No worker result authorizes publishing a partial epic PR.
