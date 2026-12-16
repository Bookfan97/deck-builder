---
name: architect
allowed-tools: Bash, Read, Grep, Glob, Write, Edit, Task, AskUserQuestion
description: "Run /architect when choosing between approaches, designing a feature or page, picking a tech stack, or when /develop says a decision is owed — anytime a load-bearing technical decision is unmade. Asks deep questions, recommends an answer, and writes a build-spec ADR to docs/adr/. Owns all ADR files."
---

## Output style (plain words, no dashes)

Write everything this skill produces (the ADR and every message to the engineer) in plain simple
language, keeping technical terms that carry real meaning but explaining each in plain words. Use
zero dashes of any kind in output (no em dash, no en dash, no hyphen as punctuation); use short
sentences, commas, or parentheses instead.

## What this skill does

Runs structured discovery, weighs options, and writes or updates an Architecture Decision Record
(ADR) in `docs/adr/`. The main thread does the writing itself; only codebase reading and web
fetching go to cheap subagents (see *Subagents*). Four modes:

| Mode | When | Design behaviour |
|---|---|---|
| `FEATURE` | Designing a new feature from scratch | First-principles design, best practices, minimal code reading |
| `ARCHITECTURE` | Tech stack or foundational architecture for a new project | Comprehensive stack evaluation, industry patterns, no code to read |
| `ENHANCEMENT` | Improving, replacing, or scaling something that exists | Read existing code + ADRs, focused option comparison |
| `CROSS-CUTTING` | Standardising a pattern across the codebase (error handling, logging, auth, naming) | Sample current state, define the standard, recommend enforcement |

- **Create**: new decision → new ADR with status `Proposed`
- **Update**: evolving decision → edit existing ADR in place
- **Supersede**: replacing a past decision → new ADR + update old ADR's status line

ADR status depends on whether a buildable scope feature links the ADR (a `docs/scope/` row whose
`ADR` cell points to it):

- **Feature-linked ADR** (typical FEATURE/ENHANCEMENT, or an ARCHITECTURE foundation with a scope
  row): status mirrors the feature lifecycle. /architect creates it `Proposed`, owns its content,
  never advances the status; /develop advances it to `In Progress` when the feature goes
  in-progress, then `Accepted` when built and verified (scope `done`). Engineer confirmation
  ratifies content only; `Accepted` means shipped.
- **Standalone decision ADR** (foundational/stack or cross-cutting standard, no scope row):
  `Proposed` when written, `Accepted` once the engineer ratifies it on confirmation (then in
  force). /develop does not advance it.

An ADR documenting already-shipped work (the "already built" path, or a linked feature already
`existing`) is born `Accepted`.

Writes no code. Never updates `AGENTS.md`/`CLAUDE.md` (/sync owns that).

## Subagents (main thread writes; subagents only read, fetch, or cross-check)

The main thread runs the whole design conversation AND writes the ADR itself, never handing the
writing (or any fix) to a subagent. Every subagent is read-only and never inherits the session
model:

- **Read the codebase** (cheapest model, Claude Code `haiku`): read-only scan of a large repo
  (ENHANCEMENT/CROSS-CUTTING). Claude Code: the `scout` type. Returns a compact map, never file dumps.
- **Fetch from the web** (cheapest model, Claude Code `haiku`): the tool-landscape check and Agent
  Skill / MCP discovery, both during the design conversation (Stage c) when a decision needs
  current facts. Claude Code: the `researcher` type. Returns a compact summary, never raw pages.
- **Cross-check the drafted ADR, only when the engineer asks** (the review preview offers it):
  read-only critique of the finished ADR, writing nothing, on the model the engineer picked. The
  main thread applies any fix.

Web fetching happens once, at Stage (c). Those links are written into the ADR's References for a
human to follow later; the AI never re-fetches them, not in the cross-check, not in /develop, not
in /audit. No subagent ever writes to the ADR.

## Asks vs acts

Ask targeted questions before writing the ADR (and before spawning any read/fetch helper); spend
the budget on substance. Sort every question:

- **INFER**: anything the prompt or codebase reveals (feature vs architecture, the stack, UI in
  scope, an already chosen provider). Derive, never ask.
- **ASK**: only what the engineer alone knows (requirements, preferences, business rules,
  compliance scope).
- **RECOMMEND**: anything expertise settles. State the pick, a one-line why, and the runner-up;
  they may override. Never a neutral menu, never a silent decision.

For the **stack**, **data model**, and **tool/provider choice**: walk the engineer phase by phase
(application type, framework, data storage, auth, deployment, API, ...), suggest each pick and let
them choose; free-text custom input always available. Work out which decisions this project
actually needs and ask each one, big architectural calls down to the smallest tool or setup
choice; never bundle a full data model, stack, or acceptance-criteria set into one
accept-or-change panel, never silently decide a tool, provider, or setup choice for them.

Grill the feature with feature-specific questions: data model, business rules, behavior, scale,
library/provider choice, and (with UI) what each screen contains and its sections. Keep asking, in
as many batched rounds as needed, until the ADR is a complete build spec. The less specified, the
more you ask. Framing (stack, platform, team/constraints) is inferred from `AGENTS.md` and the
codebase, never asked. Recommendations align with the stack in use (on a BaaS, prefer its
auth/storage over new external tools; reuse beats sprawl). Web or mobile alike: infer the platform,
never assume web.

## Artifact ownership

ADR files in `docs/adr/`, created or updated by this skill only, plus its supporting evidence
(inventories, audits), which lives in the ADR's `rationale.md` (directory ADR) or inline
(single-file ADR), never in the scope folder (`docs/scope/` is owned by `/scope`).

Two independent choices, location (repo shape) and shape (decision size):

- **Location = repo shape.** Single repo → `docs/adr/`. Monorepo → `docs/adr/<workspace>/` for a
  workspace decision, `docs/adr/_root/` for a repo-wide one (mirrors the scope). Numbering is per
  location (scan that dir for the next `NNNN`). Call the resolved location `$ADR_DIR`.
- **Shape = decision size.** Simple decision: one file `$ADR_DIR/NNNN-title.md`, everything inline
  and tight. An umbrella (related sub-decisions), or heavy/foundational, or warranting a
  `verify.md`, uses the directory shape: `$ADR_DIR/NNNN-title/` with `index.md` on top plus
  `rationale.md` beside it (and child ADRs `NNNN-<child>.md` for an umbrella). Never double the
  name; the directory carries the number, the top file is `index.md`. Default to a single file;
  use the directory shape when there are child decisions, when keeping the reasoning out of every
  build read pays, or when a `verify.md` is warranted.

  A directory ADR has exactly two core files (plus optional `verify.md` and child ADRs):
  - **`index.md`** — the build spec `/develop` reads: `## Summary`, `## Requirements`,
    `## Decision`, the design/spec section, `## Build plan`, `## Consequences`, `## Follow-up`, and
    a one-line `## Rationale` pointer to `rationale.md`. An umbrella also opens with a
    `## Structure` manifest linking every child ADR (one line each) and holds any cross-child
    contract.
  - **`rationale.md`** — the decision record `/develop` skips: `## Context`, `## Options
    considered`, `## Rationale`, `## References`, and bulky evidence under its own subheading. No
    `research/` folder; all evidence lives here.
  - Child ADRs (umbrella only) are flat `NNNN-<child>.md` files, each self-sufficient to build from
    with a short inline rationale (not its own `rationale.md`); promote one to a directory only
    when it grows heavy. Cross-child contracts live in the umbrella `index.md`.
- **One narrow exception into the scope:** after the ADR is confirmed, update the matching feature
  to the built-ready shape (exact edits in *After the ADR is written*, step 3). Never dump the
  atomic task list into the scope. No matching feature: offer to enroll one (see the derive-tasks
  step).

**Artifact base.** ADRs live under `docs/` by default. If `docs/` is a published docs site
(`docusaurus.config.*`, `.vitepress/`, `mkdocs.yml`, Astro Starlight, or Nextra detected), use
`.workflow/` instead (`.workflow/adr/`). Always follow whichever base already exists.

---

## Portability (any OS, any agent)

- **Commands**: `git` is the only required CLI, same on every OS. Other shell snippets
  (`mkdir -p`, `date`, `find`, `ls`, `cat`, `wc`) are POSIX reference, not literal scripts; use
  your agent's file tools and your knowledge of today's date. Create `docs/adr/` with your write
  tool, not `mkdir`.
- **Bundled files**: `agent-prompt.md`, `agent-modes/*.md`, `adr-template.md` live relative to this
  skill's folder. The main thread reads them itself right before it writes the ADR (see *Write the
  ADR*) — at write time only, not during pre-flight, so they don't sit in context through the
  interview.
- **No interactive-question support?** Use whatever your agent provides (an options picker); fall
  back only where missing: ask the rounds as plain text with the same options.

## Execution

### Step 0 — Topic check (before pre-flight)

If no design topic was provided (`/architect` with no argument or an empty description), stop and
ask before doing anything else:

"What design decision do you want to work through? Describe the feature, system, or choice you
need to design in one or two sentences."

Wait for the answer; use it as the design topic before pre-flight.

---

### Pre-flight (main model)

Run these steps (the `git` commands are literal; everything else uses your agent's file tools):

- **Freshness (teams):** `git fetch` quietly, pick the base branch (`main` if
  `git rev-parse --verify main` succeeds, else `master`), count commits behind with
  `git rev-list --count HEAD..origin/<base>`. If >0, warn "pull first" before deciding.
- **Resolve the ADR location** (`ADR_DIR`) = the scope workspace mirrored into `docs/adr/`: single
  repo → `docs/adr/`; monorepo workspace → `docs/adr/<workspace>/`; repo-wide → `docs/adr/_root/`.
  Determine `<workspace>` as the scope does (topic/path/scope row). Create the directory if missing.
- **Today's date**: use today's date (inject it into the ADR).
- **List existing ADRs in this location**: `NNNN-*.md` plus any `index.md` in `$ADR_DIR`, for
  numbering (per location) and related-decision detection.
- **Count source files** (e.g. `.ts`, `.tsx`, `.js`, `.py`, `.go`, `.rs`, `.java`), excluding
  `node_modules/`, `.git/`, `dist/`. Informs how much code there is, and whether to offload reading
  to a `scout` subagent.
- **Read project context**, the source of truth for the stack and community skills: root
  `AGENTS.md` (fall back to `CLAUDE.md`, else MISSING), plus the nested `<area>/AGENTS.md` for this
  feature's area if one exists.
- **Read the build approach for THIS feature**: the delivery strategy that governs how `## Build
  plan` is ordered and sliced. Precedence: this feature's scope-row `Approach` override, else the
  project default (root `AGENTS.md` first, else the scope header in `docs/scope/`). A feature with
  its own approach is built by ITS approach. The family: **Tracer Bullet** (thin vertical slices
  end-to-end), **Skateboard** (thinnest usable whole, then grow), **Facade** (UI shell first, wire
  the backend later), **Journey** (one complete user path per phase), or a project-specific
  variant. If neither records one, note the assumption and default by Staff/Principal judgment
  (prefer end-to-end / Tracer-Bullet slices for production work). Carry it into the ADR and let it
  visibly shape the ordering: Facade leads with the UI shell on placeholder data and defers the
  migration; Journey completes one user path before another's; Tracer Bullet stands up a thin
  end-to-end thread first, then thickens; Skateboard builds the smallest usable slice.
- **Locate the linked scope feature (if any):** cheaply scan `docs/scope/` filenames/headings
  (including per-workspace subdirs) for a feature matching this topic; open only the single scope
  file containing it (`scope.md`, or the matching `<epic>.md` in a split). If found, read that
  row's intent plus any acceptance-criteria seeds (they seed Stage (a)) and remember the file/row
  for the derive-tasks and linking steps; this also settles feature-linked vs standalone status.
  If no row matches, note the standalone-decision path and don't create one now.
- **(Optional)** list installed skills dirs for availability only (`.claude/skills/`,
  `.agents/skills/`, `skills/`). Relevance is decided by AGENTS.md plus the feature, not
  name-matching.

From the ADR list (paths relative to `$ADR_DIR`):
- **Next number**: highest existing + 1, zero-padded to 4 digits; `0001` if none (an umbrella
  directory counts as one number). Collision guard (teams): re-list `$ADR_DIR` immediately before
  writing; if the chosen `NNNN` exists, bump to the next free number. Never overwrite an existing
  ADR; after writing, confirm no concurrent run took the same number.
- **Filename / shape**: kebab-case slug from the topic, max 5 words, no articles, lowercase.
  Simple → `$ADR_DIR/NNNN-kebab-title.md`. Umbrella (≥2 related sub-decisions) → directory
  `$ADR_DIR/NNNN-kebab-title/` with `index.md`, `rationale.md`, and children `NNNN-child.md`.
  Decide from the topic's breadth before you write.
- **Related ADRs**: two cheap passes. First read only each existing ADR's title line; then read
  the first 20 lines (title, status, opening of Context) of only the few whose titles plausibly
  overlap, to confirm. Flag matches.
- **Child-of-umbrella detection**: if the topic is a sub-decision of an existing umbrella
  (`$ADR_DIR/NNNN-<umbrella>/`), place the new ADR inside it as the next child (`NNNN-child.md`)
  and add it to the umbrella's `index.md` list, not a new top-level ADR. Same path when `/develop`
  hits a decision mid-build. Tell the engineer where it's going.
- **Update/supersede detection**: if an existing ADR clearly overlaps the topic (same domain,
  system, decision), before the staged conversation present a decision panel (plain-text options
  where the agent has no picker; the picker adds Other automatically): "I found an existing ADR
  that may overlap: `[path]`, [title]. How should I treat this?", options: **New decision (create a
  new ADR)** · **Update the existing ADR in place** · **Supersede it (a new ADR replaces it)**.
  Pre-select the "(recommended)" option by overlap strength (near-identical → Update or Supersede;
  adjacent → New). On update/supersede: set OPERATION, read the existing ADR in full; skip the
  staged conversation for in-place updates.

**Community skills** come from the project's `AGENTS.md`, never a hardcoded name table:

1. Root and nested `AGENTS.md` each have a `## Agent skills` section listing installed skills as
   bullets with location and a one-line note; pick out the ones relevant to *this* feature.
2. Open a relevant skill on demand while writing, only if it materially shapes the decision (see
   *Write the ADR*, item 12). Skip the rest.
3. Available ≠ relevant. If a clearly relevant skill is installed but not yet referenced in
   `AGENTS.md`, use it anyway and flag (ADR Follow-up) that it belongs in the right context file.
4. Whatever the context files show the project already uses (a BaaS, an ORM, a payment provider,
   an auth library) is what your library/provider recommendation must build on, not an unrelated
   external tool. A genuinely better option that isn't installed goes in an ADR Follow-up rather
   than being silently assumed.

**Workflow skills** (never treat as community skills): `audit`, `architect`, `scope`, `develop`,
`check`, `test`, `document`, `debug`, `sync`, plus new workflow skills as they're created.

---

### Scope validation, framing, and staged design conversation

For create or supersede operations, this is a hard gate: **read
`internal/design-conversation.md` in full before you ask the engineer a single design question,
and follow it.** It contains Scope validation (including the already-built documentation path),
Framing, and the staged design conversation. The *Asks vs acts* section above is only a summary of
the intent, NOT the protocol. Do not open the interview, generate questions, or write the ADR
until you have read that file. (Skip it only for in-place ADR updates.)

### Write the ADR (main thread)

After the staged conversation, you write the ADR yourself. Do not spawn anyone to draft, research,
or critique it. Resolve this skill's folder to an absolute path and Read three files now (only
now): `agent-prompt.md`, `adr-template.md`, and the one mode file matching the inferred MODE:
`FEATURE` → `agent-modes/feature.md`, `ARCHITECTURE` → `agent-modes/architecture.md`,
`ENHANCEMENT` → `agent-modes/enhancement.md`, `CROSS-CUTTING` → `agent-modes/cross-cutting.md`.

Then write the ADR, applying:
- **From `agent-prompt.md`**: adopt the persona and follow the common instructions, Step 0, Step
  0b, `## Expert rules that apply to all modes`, and `## Report format`. At `## Instructions by
  mode`, follow only the mode file above; ignore the others. `agent-prompt.md` is written as a
  subagent brief with ALL_CAPS placeholders; read those as the inputs you already gathered (listed
  below) and apply the rules to yourself.
- **From `adr-template.md`**: use only the part between `=== ADR TEMPLATE START ===` and
  `=== ADR TEMPLATE END ===` (section structure + field guidance). The trailing reference/meta
  sections (`## Filename conventions`, `## Status values` table, umbrella/child-status notes,
  `## Writing rules`) are your own guidance: you resolved filename, shape and initial
  `**Status**:` in pre-flight; write the `**Status**:` line per the "On the initial `**Status**:`
  line" rule in `## Expert rules that apply to all modes`. Do not edit `adr-template.md`.

**References and links — reuse the Stage (c) `REFERENCES_LEVEL`.** Write the References section and
`(basis: ...)` citations only at the chosen level: `none` = no `## References` section and no
citations anywhere (Rationale stays); `sources` = named Project sources and Practices only, no
links; `sources+links` = sources plus the verified links the Stage (c) checks already returned. Do
NOT fetch or re-fetch now; an unverified link is cited by name with no URL. The written links are
for a human to follow, not for later AI reads. Only if Stage (c) never ran (e.g. the documentation
path), present the References consent panel now (recommended pick `No references, keep it clean`)
and set `REFERENCES_LEVEL` to `none` or `sources` (no write-time fetch, so `sources+links` is not
offered here).

The inputs to apply (you already have them):
1. Design topic (from the user's original message)
2. The inferred framing: MODE, platform (web/mobile/API), stack & conventions (from
   `AGENTS.md`), and any constraints/compliance inferred or confirmed
2a. The feature's build approach (pre-flight precedence) → `BUILD_APPROACH`; order and slice
   `## Build plan` by what it implies for this feature
3. All staged-conversation answers, stage by stage: confirmed acceptance criteria (already IDed
   AC-1…, to seed `## Requirements`), confirmed data model (to seed `## Build plan` task 1),
   confirmed stack/tool picks, API surface, authz model, edge cases. Documentation path (staged
   conversation skipped): treat as `"Staged design skipped — documenting an already-made
   decision"`, not an error
3a. The RECOMMEND items → `RECOMMEND_ITEMS_OR_NONE`: make each call and justify it, don't echo it
   back as an open question; if none, `"none"`
3b. References level → `REFERENCES_LEVEL` (per the rule above); if Stage (c) never ran and you
   have not asked, default to `none`
4. Context-file contents: `AGENTS.md` (root + nested), or `CLAUDE.md` fallback, or "MISSING"
5. Existing ADR list (filenames + first line of each)
6. Related ADR paths (flagged in pre-flight)
7. The resolved `$ADR_DIR`, next number, and shape. Umbrella: write the named child decisions;
   inventory/audit evidence goes in `rationale.md`, never in `docs/scope/`, never loose in the code
   tree. Only `index.md` carries a `**Status**:` line (it mirrors the feature); child ADRs omit
   the lifecycle Status
8. Source file count (for a large ENHANCEMENT/CROSS-CUTTING codebase, offload reading to a
   `scout` subagent and write from its map)
9. Operation: `create` | `update` | `supersede`
10. Today's date (from pre-flight)
11. Documentation context (if the "already built" ran: the engineer's free-text answers on why it
    was chosen, alternatives, tradeoffs)
12. Community skills relevant to this feature (per pre-flight): open on demand, only if it
    materially shapes this decision; its conventions are authoritative when consulted. Name each in
    the `## Decision` **Implementation skills** field

---

### After the ADR is written

Once the ADR file exists, read `internal/after-subagent.md` and follow it for the ADR self-check,
self-review, confirmation, status ratification, scope linking, and the final spoken summary. Do not
read it before you write the ADR.

### Update / Supersede path

- Pre-flight: read the existing ADR in full
- Skip the staged conversation if operation is in-place update
- Set the operation: `update` or `supersede`
- If supersede: write the new ADR AND update the old ADR's status to `Superseded by
  [NNNN](NNNN-title.md)`

---

## Reference files

- ADR template: `adr-template.md` (read at write time)
- ADR writing rules & persona: `agent-prompt.md` (read at write time)
- Mode-specific writing instructions: `agent-modes/*.md` (only the matching mode file, at write time)
- Main-thread design conversation: `internal/design-conversation.md` (only for create/supersede)
- Tool skill & MCP discovery/offer: `internal/tool-discovery.md` (only when the stack walk settles
  a new tool; the web/registry fetch runs in a `researcher` subagent)
- Main-thread completion flow: `internal/after-subagent.md` (only after the ADR is written)
- The staged design conversation is generated per feature (stages a–f), not stored; no canned
  question lists. If a topic is too vague to generate from, narrow it first (scope validation, or
  one clarifying question), never fall back to generic MCQs
