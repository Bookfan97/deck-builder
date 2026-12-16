# How are resumed branches, changing prerequisites and claims kept consistent?

Type: task (wayfinder:task, AFK)
Status: resolved
Assignee: Noah Day
Blocked by: none

## Question

Review the complete workflow again for recovery, parallel scheduling and evidence contradictions.

## Resolution comment — 2026-11-12

Claimed and resolved under the requested additional pass. New workers create branches; recovery workers resume existing heads without resetting prior work. Run-owned dirty state is preserved on resume. Each worker records included dependency heads; upstream repairs invalidate affected descendant evidence and trigger coordinated incorporation/revalidation. Re-read nonexclusive tracker claims before dispatch, including distinct runs by the same user. Validate remote heads and acceptance/discovery evidence rather than trusting a success label. Dry-run only inspects baseline commands/evidence, because running tests can write fixtures/caches or external data. Final evidence must apply to the committed final head/tree.

Updated ../../SKILL.md and ../../references/worker-brief.md. Checked reference resolution and worker JSON. Static scenario walkthrough covered branch-exists recovery, stale dependent results, same-user claim races, and write-producing dry-run tests. No live epic was launched.
