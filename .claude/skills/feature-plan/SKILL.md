---
name: feature-plan
description: Plan and ticket new features or bug fixes end-to-end — reads context files, runs architect-style planning, aligns on domain language, breaks work into vertical-slice tickets in dim (if available), and updates context docs as understanding evolves. Use when starting a new feature, planning a fix, or the user says "let's build X", "help me plan this feature", "create tickets for X" — or, when the idea is too big or foggy for one session, to run its wayfinder → architect → to-spec → to-tickets arc instead.
---

# Feature Plan

**Gate:** ask — wait for explicit approval of the plan breakdown before tickets are filed.

Plan a feature or fix end-to-end: understand the codebase, think through the design, and land the work as ready-to-grab dim tickets (or markdown if no dim project is configured).

## When the idea is too big for one session (was /plan-to-build)

If the idea is foggy and clearly more than the single-session workflow below can hold, switch to the four-skill arc instead. Read all four skills in full first — this section defines only the seams:

```
idea → wayfinder: chart the map, work its decision tickets to closure
     → architect | grill-with-docs: resolve each ticket at its weight
     → to-spec: synthesize the resolved map into a spec
     → to-tickets: break the spec into vertical slices
```

- Run `wayfinder`'s "Chart the map" mode exactly as written; its same-session interview steps run via `grill-with-docs`. If charting surfaces no fog — the whole thing fits in one session — skip the map and go straight to `to-spec` on the conversation as-is, then `to-tickets`.
- Working the map: before opening each `grilling` ticket, classify it against `domain-modeling`'s ADR bar (hard to reverse, surprising without context, real trade-off — all three must hold). Meets the bar → `architect`, and the resulting ADR is the ticket's resolution artifact. Doesn't → `grill-with-docs`; glossary-sized decisions stay lightweight. Research, prototype, and task tickets run exactly as `wayfinder` specifies.
- Once the map is clear: `to-spec` synthesizes the whole map — read the Destination, Decisions-so-far, and every closed ticket body first; no re-interviewing. Then `to-tickets` for the slices; a slice that reopens a resolved decision is a bug in the breakdown.
- The `disable-model-invocation` flags on `/wayfinder`, `/grill-with-docs`, `/to-spec` and `/to-tickets` are waived while this skill runs: invoking this skill is the deliberate trigger those flags exist to require.
- Any stage's own stop is honored — never papered over to keep the arc moving. If a stage says stop and ask, stop and ask.

## Workflow

### 1. Read project context

Before anything else, look for and read in order:

- `AGENTS.md` or `CLAUDE.md` at the project root — note the read-order block if present
- `context/` folder files (follow the AGENTS.md read-order if present, otherwise read all)
- `CONTEXT.md` and `docs/adr/` at the project root
- `openspec/config.yaml` — if present, this repo uses OpenSpec. Read `openspec/specs/*/spec.md` (current-state capability specs) and skim `openspec/changes/` (in-flight proposals) so the plan is grounded in the same ground truth OpenSpec already tracks. If `openspec/config.yaml` is absent, skip step 6 later and proceed exactly as before.

Note what is missing. You will update these at the end. If `CONTEXT.md` and the `context/` folder are both missing, pause and ask whether to run `/init-context` first before continuing.

### 2. Explore the codebase

Use the Explore subagent to understand the area being touched — brief it with a typed task (what to find and what to return), never the raw conversation:

- Find files directly relevant to the feature or fix
- Identify existing patterns, abstractions, and seams
- Note anything that would change, be extended, or be blocked

### 3. Architect session

Run the full `/architect` workflow inline (do not invoke the skill — execute its steps directly). If `openspec/specs/` exists, treat its capability specs as ground truth alongside `docs/adr/` — a decision that contradicts an existing OpenSpec requirement needs the same scrutiny as one that contradicts an ADR.

**Align on language** — identify 3–5 terms from the feature description that could be interpreted more than one way. Present them for confirmation before going further.

**Surface decisions** — ask one decision at a time, share what you would do and why, wait for the answer. Only ask about decisions that would meaningfully change the implementation direction.

**Produce an implementation plan** once every decision is resolved. Wait for explicit user confirmation before proceeding.

```
## Implementation Plan — [Feature Name]

### What we are building
[One clear paragraph]

### Language we agreed on
- [Term]: [agreed definition]

### Decisions made
- [Decision]: [what was decided and reasoning]

### Assumptions
- [Anything not explicitly confirmed]

### How to build it
[Concise ordered list of steps]
```

### 4. Domain alignment (grill-with-docs style)

After the architect session, if the feature touches terms that are:
- Vague or overloaded in the plan
- Missing from `CONTEXT.md`
- Conflicting with an existing glossary entry

Then for each such term:
- Propose a precise canonical definition
- Cross-reference with the codebase to confirm
- Update `CONTEXT.md` inline as terms resolve — do not batch

If an architectural decision during grilling meets all three criteria (hard to reverse, surprising without context, result of a real trade-off), offer an ADR. Skip ephemeral reasons.

### 5. Break into vertical slices

Draft tracer-bullet tickets following the to-tickets process:

- Each slice cuts end-to-end through every layer (schema → API → UI → tests)
- A completed slice is demoable or verifiable on its own
- Label each HITL or AFK — prefer AFK wherever the path is clear
- Note blocking dependencies between slices

Present as a numbered list and quiz the user:
- Does the granularity feel right?
- Are the dependency relationships correct?
- Should any slices be merged or split?
- Are HITL / AFK labels right?

Iterate until the user approves the breakdown.

### 6. Record the plan as an OpenSpec change (if `openspec/config.yaml` exists)

Skip this step entirely if the repo has no `openspec/config.yaml`.

The OpenSpec change becomes the plan of record; dim tickets in step 7 are generated from it, not the other way round.

- Derive a kebab-case change name from the feature (same name you'd use for a dim epic slug).
- Run `openspec new change "<name>"` to scaffold `openspec/changes/<name>/`.
- Run `openspec status --change "<name>" --json` to get the artifact build order, then fill each artifact using `openspec instructions <artifact-id> --change "<name>" --json` for its template/rules (same mechanics as `/opsx:propose` — see `.claude/skills/openspec-propose/SKILL.md` if present):
  - `proposal.md` — **Why** from the architect session's problem statement, **What Changes** from the implementation plan, **Capabilities** listing new/modified capability names (cross-reference `openspec/specs/` for existing ones so modified capabilities aren't miscategorized as new), **Impact** from the codebase exploration in step 2.
  - `design.md` — the decisions surfaced and confirmed in step 3's architect session, plus goals/non-goals.
  - `tasks.md` — one task group per vertical slice from step 5, with each slice's steps as checklist items (`- [ ] N.N description`).
- Run `openspec validate --specs` (or `openspec status --change "<name>"`) to confirm the change is apply-ready before moving to step 7.

### 7. Create dim tickets (if a project is configured)

Check whether a dim project exists for this repo. Look for:
- dim ticket URLs or `DEF-` keys in existing issues, `CONTEXT.md`, or AGENTS.md
- A `dim` or `definitiveinfinitymedia.com` reference in any context doc
- Or simply ask: "Is there a dim project for this repo?"

**If yes** — publish the approved slices as dim tickets in dependency order (blockers first), one ticket per `tasks.md` task group if step 6 ran, using this template and the `dim_create_ticket` MCP tool (or `dim_create_epic` for the parent/epic itself):

```
## Parent
[Parent ticket reference, or omit]

## What to build
[End-to-end behavior, not layer-by-layer. No file paths unless they encode a decision.]

## Acceptance criteria
- [ ] Criterion 1
- [ ] Criterion 2

## Blocked by
[Ticket reference, or "None — can start immediately"]

## OpenSpec change
[openspec/changes/<name> — task group N, or omit if step 6 was skipped]
```

Required `dim_create_ticket` arguments: `title` and `team` (resolve the team name with `dim_list_teams` if unsure). Optional: `description` (use the template above), `priority` (default "Medium"; resolve names with `dim_list_priority_levels`).

Link child tickets to their parent/epic with `dim_set_parent` and set dependencies by recording them in the description (`Blocked by`) — dim currently exposes parent/subtask relationships through `dim_set_parent` and `dim_manage_epic_subtasks`; use those to build the tree.

**If no dim project** — output tickets as formatted markdown ready to paste elsewhere.

When an existing ticket already covers a slice, update it rather than creating a duplicate.

If step 6 ran, after tickets exist add a `dim: DEF-xxx, DEF-yyy` line to the OpenSpec change's `proposal.md` (near the top, after Why) so `/ticket-to-shipped` can resolve the change from either direction.

### 8. Update context files

After the plan is confirmed and tickets are created:

| File | What to update |
|---|---|
| `CONTEXT.md` | Any terms resolved during the session |
| `context/build-plan.md` | Add the new feature to the roadmap |
| `context/progress-tracker.md` | Add feature as "Planned" with the first ticket reference |

Rules:
- Only update files that already exist — never create new context files during a develop session
- Keep `CONTEXT.md` as a glossary only — no implementation details
- If `context/build-plan.md` or `context/progress-tracker.md` are missing, note it at the end as a suggestion to run `/init-context`

## Key constraints

- Read context before exploring code — never invent terminology
- Do not implement code during this session — implementation goes through `/ticket-to-shipped`
- Keep all dim tickets scoped to one repo and one dim team
- Prefer AFK slices over HITL wherever the path is clear
- Do not close or modify any parent issue that existed before this session
- When `openspec/config.yaml` exists, the OpenSpec change is the plan of record — dim tickets are a projection of its `tasks.md`, not a second independent source of truth. Never edit a slice's scope in one place without reflecting it in the other.
- Never run `openspec archive` from this skill — archiving happens at implementation completion, which is `/ticket-to-shipped`'s responsibility

## Definition of done

You are done when all five hold:

1. **Context was read before code.** AGENTS.md, CONTEXT.md and ADRs were the first reads, and their terminology was used, not invented.
2. **The design is thought through end to end.** Load-bearing choices were decided (or routed to `/architect`), not left implicit in tickets.
3. **The work landed as vertical-slice tickets** in dim (or the markdown fallback), each slice shippable on its own, all scoped to one repo and one team.
4. **Context docs were updated as understanding evolved**, with CONTEXT.md kept glossary-only.
5. **No code was implemented.** Implementation goes through `/ticket-to-shipped`, and no pre-existing parent issue was closed or modified.

## Report

- **Result**: the plan, and the tickets filed (count plus links, or the markdown path).
- **Changed or checked**: context docs updated, tickets created or amended, terminology settled.
- **Verification**: slices are vertical and independently grabbable, tracker state matches the plan, OpenSpec `tasks.md` and dim stay in sync where both exist.
- **Open items**: suggestions noted (such as a missing `/init-context`), decisions deferred, and anything the next session should read first.
