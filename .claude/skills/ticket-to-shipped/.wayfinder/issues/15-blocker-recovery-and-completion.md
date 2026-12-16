# How does the run work through blockers until the entire epic is complete?

Type: task (wayfinder:task, AFK)
Status: resolved
Assignee: Noah Day
Blocked by: none

## Question

Update the skill so technical blockers and failed attempts lead to recovery and continued execution until all required epic work is complete, without publishing partial PRs or abandoning independent work.

## Resolution comment — 2026-11-12

Claimed and resolved for the user’s explicit execution request. Recommendation adopted under the map’s delegated-judgment preference: a worker failure is an attempt outcome; only the complete validated epic is a successful run outcome. Diagnose blocking roots, repair prerequisites within authorized repo/epic scope, continue from pushed work, and retry only with changed conditions or new evidence. Prioritize prerequisite branches and requeue dependents immediately; independent work continues within the parallel cap.

Routine technical problems do not require a “continue” prompt. Genuine external scope/access, ownership or intent boundaries require specific input and preserve an unfinished continuation. Repeated unchanged failures do not justify infinite retries. One transient retry is allowed; two recovery attempts with the same failure and no new evidence trigger a precise unresolved-input report. New evidence permits further progress. Never bypass checks, steal another claim, invent consent or treat waiting as completion.

Keep the prior user-requested publication contract: reviewed worker branches only; one epic PR after every required scope item and integrated validation/review; no merging or premature tracker Done. Hosted failures are repaired on that same PR. Dry-run recovery is read-only.

Implemented in ../../SKILL.md, ../../references/worker-brief.md and ../../GLOSSARY.md. Supersedes the conflicting retry/stop and PR-topology rules in older resolved tickets. Structural validation and scenario walkthrough performed; no new live epic run was launched.
