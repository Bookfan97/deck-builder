# What test evidence and discovered tickets are required to complete an epic?

Type: task (wayfinder:task, AFK)
Status: resolved
Assignee: Noah Day
Blocked by: none

## Question

Improve testing, test writing and ticket writing so completion means all agreed epic behavior is implemented and evidenced, including requirements discovered during execution.

## Resolution comment — 2026-11-12

Claimed and resolved under the user’s requested skill update and the map’s delegated-judgment preference. Add a criterion-to-owner-to-test evidence matrix. Write missing behavior tests at the appropriate level, regression tests for bug fixes where practical, and cross-subtask interaction tests on the composed epic. Preserve reasonable no-new-test cases for documentation and low-impact changes. Record actual command outcomes at the final head, and isolate mutable test resources.

Required discovered work is implemented cohesively or made a direct-child task by the orchestrator, added to the plan and executed before publication. Optional work is deduplicated and filed outside the epic with evidence it does not invalidate acceptance. Ticket creation alone never clears a blocker. Missing tracker access produces an explicitly unfiled draft, not fabricated success.

Implemented in ../../SKILL.md, ../../references/worker-brief.md and ../../references/quality-and-discovery.md. Scenario and structural checks performed. No live tracker mutation or new epic run was needed for this instruction update.
