---
name: check
compatibility: Built for Claude Code — dispatches to the `verify` and `review` skills. Installs on any Agent Skills client but is tuned for Claude Code.
allowed-tools: Skill, AskUserQuestion
argument-hint: "verify | review"
description: "Alias/dispatcher for `verify` and `review`. Run /check verify to drive the real running app against the spec (runtime confirmation), or /check review to have a different model read the diff for correctness, security, and quality (before-merge gate). Bare /check asks which one you mean. Use when the user types /check, /check verify, or /check review, or asks to confirm a change is done, ready to merge, or actually works before merging."
---

**Gate:** ask — a bare /check never guesses; it asks verify, review, or both through the question tool.

## What this skill does

`/check` is a thin dispatcher over two existing skills — it does not duplicate their logic:

| Subcommand | Delegates to | What it confirms |
|---|---|---|
| `/check verify` | `verify` | The real app, run and driven end to end, produces the observable result the spec promised. Runtime confirmation, not just green tests. |
| `/check review` | `review` | The diff, read by a different model than the one that wrote it, is correct, secure, and maintainable. Fresh-eyes review, not a rubber stamp. |

Together they are the two halves of "confirm this before merge": does it work, and is it well built.

## Instructions

1. Parse the argument after `/check`:
   - `verify` (or `runtime`, `run`, `works`) → invoke the `verify` skill via the Skill tool, passing through any remaining argument (e.g. a feature name) unchanged.
   - `review` (or `diff`, `code`) → invoke the `review` skill via the Skill tool, passing through any remaining argument unchanged.
2. If `/check` is run bare (no subcommand), do not guess. Use AskUserQuestion to ask whether the user wants `/check verify` (does it actually work), `/check review` (is the code good), or both in sequence (verify first, then review — matches the normal pre-merge order).
3. If both are requested, run `verify` to completion first, then `review` — a change that doesn't work yet isn't worth reviewing for style.
4. Do not reimplement verify or review logic here (no launching the app yourself, no diff reading yourself) — this skill only routes and reports what the delegated skill found.
