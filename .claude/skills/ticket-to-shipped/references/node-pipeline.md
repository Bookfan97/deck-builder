# Per-subtask pipeline

The stage sequence that takes **one** ticket from claimed to merge-ready. Two skills follow it: `ticket-to-shipped` (one ticket driven in this session, or one supervised worker per node in a tree run) and `epic-to-shipped` (an orchestrator drives a worker per subtask). The stages and their judgment are identical. Only the **caller choices** below differ, and each caller states its choices before pointing here.

```
claim → [develop + test] ─boundary A─ [verify, debug on failure] ─boundary B─ [code-review, apply findings]
      → (sync, if the caller runs it per ticket) → commit, close-out
```

## Caller choices

| Choice | What the caller must define |
|---|---|
| **Boundary A / B** | How a fresh context starts after develop+test (A) and after verify passes (B). The next stage must begin from repo state plus a short note, never from the build transcript. |
| **Tracker writes** | Who claims, who moves state, who posts progress and close comments. "The tracker step" below means whatever the caller assigned. |
| **Questions** | Where a stage's question goes when a decision is the human's. Never guess at intent to keep moving. |
| **Per-ticket `/sync`** | Run Stage 5 here, or skip it because the caller runs `/sync` elsewhere. |
| **OpenSpec ticking** | Tick this ticket's `tasks.md` items in its own commits, or leave them for the caller. |
| **Done state** | What close-out moves the ticket to. |

## Why the two boundaries sit where they do

`develop`, `verify` and `code-review` each bootstrap from repo state (an ADR, the running app, `git diff`), not from the conversation that produced them, so the state that matters survives a fresh context. Carrying the build transcript forward actively hurts. `verify` should judge whether the app does what the ticket asked, not lean on the builder's account of what it did. `code-review`'s value is specifically a second, uncontaminated read of the diff (a different model is better still).

- **Never** start a fresh context before or during `develop`. It is interactive (it may ask things, or stop and route to `/architect` when a load-bearing decision is undecided) and needs the ticket's full context to make those calls.
- At each boundary, write a short note: what was built and why, what was checked, and any open question for the next stage. That note is the only thing that crosses.

## Stage 1: Claim

The tracker step claims the ticket (assign it, move it to the working state) before any work starts, so a concurrent run skips it. This is the first write for this ticket.

## Stage 2: Build (`/develop` + `/test`)

Run `/develop` against the ticket. If it stops and routes to `/architect` because a load-bearing decision is undecided, let that happen. Don't skip it to keep the pipeline moving: resume `/develop` once the ADR exists. If OpenSpec ticking is on, check off each `tasks.md` item (`- [ ]` → `- [x]`) as it's completed, in the same commit as the work it covers.

Once `/develop` finishes, run `/test` in the same context. It targets uncommitted changes automatically, so this is a same-turn continuation, not a fresh invocation with re-derived scope.

Run the relevant test suite, then lint and typecheck where they exist, and fix failures before moving on.
- **Baseline already failing:** if a required check already fails on the baseline branch, continue only when the failure is clearly unrelated and doesn't block verifying this ticket. File or reference a follow-up ticket for it and note the decision in a progress comment. Otherwise stop and fix the introduced failure before touching anything else.
- **Shared infrastructure:** if the change touches code paths, modules, scripts, test helpers or config that other ticket areas rely on, run the broader suite even if it's slower.

The tracker step posts a short factual progress comment (what changed, what was checked). Then **boundary A**.

## Stage 3: Confirm it works (`/verify`, `/debug` on failure)

Start from the boundary note and drive the actual change per `/verify` (reached through `/check verify`). If it fails, run `/debug`, its own reproduce/localize/hypothesize/fix/verify loop: minimal fix only, no scope creep. Then re-run `/verify`. Repeat until it passes, or until the failure turns out to be a scope question rather than a bug. In that case route it as a question; don't let `/debug` guess at intent. Re-run any required check that a `/debug` fix touched before moving on.

Then **boundary B**.

## Stage 4: Second-pass review (`/code-review`, findings applied)

Start from the boundary note and run `/code-review` against the ticket's base (the branch or commit it was cut from) at `medium` or `high` effort. This is a real change, not a one-line diff.
- **Apply confirmed findings** directly: hard violations of a documented standard, missing or wrong spec requirements, and correctness bugs.
- **Leave judgement calls unapplied**, and list them in the close comment.
- **Unsure about a finding, or it touches behavior `/verify` already confirmed:** re-run `/verify` on that narrow slice rather than trusting the fix blind.

Re-run the required checks after any applied fix.

No fresh context before Stage 5. `/sync` is cheap and benefits from knowing what review just changed.

## Stage 5: Fold back into project knowledge (`/sync`), if the caller runs it per ticket

Run `/sync` to update `AGENTS.md`, reconcile the scope entry, and flag any ADR the change made stale. Surgical, additive edits only, per `/sync`'s own scope.

## Stage 6: Commit and close out

**Commit style**: a Conventional Commits header, plus a footer naming the exact tracker status and a short human ticket label:

```text
feat: implement search filter

Ticket: DEF-123 (search filter)
Status: In Progress
```

Adapt the footer's status line to whatever the tracker calls it (a dim workflow state, a GitHub/GitLab "Closes #n"). Keep one commit per ticket wherever possible so each ticket's change stays traceable.

**Close out**: the tracker step posts a factual close comment (what changed, what was checked, any unapplied review judgement calls) and moves the ticket to the caller's done state. Don't mark a ticket done unless the checks that exist (tests, lint, typecheck) support it.

**Untapped work discovered mid-run**: search for an existing ticket that already covers it, and reference it if one exists. If not, create a follow-up ticket through the tracker's "publish" convention rather than folding the work into this ticket. Reserve that for work that is materially separate or likely to be tracked on its own, not trivial scope drift. Note the decision in a progress comment. If the discovered work is big enough to need its own plan (not just a follow-up ticket), stop and suggest `/feature-plan` rather than improvising scope here. Neither caller ever creates a new OpenSpec change itself.

## What the pipeline does not do

It doesn't re-implement any stage's own judgment. `/develop` decides when a decision is load-bearing enough to route to `/architect`. `/verify` decides pass or fail. `/code-review` decides what's a real finding. The pipeline only sequences the stages and defines the seams between them.
