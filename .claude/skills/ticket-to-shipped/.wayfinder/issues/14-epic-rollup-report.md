# What does the final rollup on the epic and to the user contain?

Type: grilling
Status: resolved
Blocked by: 06, 07, 09, 11, 12

## Question

What is the shape of the run-end report, posted on the epic as the `rollup` comment and shown to the user in chat?

## Answer

Resolved 2026-11-10. **Decision delegated** (the user said "use best judgment").

The epic comment and the chat report have the same content. It's built entirely from the worker results plus the orchestrator's own run-end steps. Sections, in order (empty sections are omitted):

1. **Header:** the marker line, plus counts by outcome (merge-ready / needs-human / blocked / failed / skipped).
2. **Merge order:** a table in bottom-up stack order, with columns subtask (linked by title), PR, base branch, checks run, and notes (e.g. "contains #X").
3. **Waiting on you:** each needs-human subtask with its question and worker thread link.
4. **Blocked / failed:** each with its reason or the stage that failed, plus its pushed branch.
5. **Integration check:** pass/fail, what was excluded, and any follow-up ticket filed.
6. **Sibling conflicts:** results of the `git merge-tree` pairwise check.
7. **Follow-up tickets** workers created.
8. **Docs:** the `/sync` PR, and the OpenSpec archive command if one applies.
9. **Skipped at plan time:** Needs Planning, someone else's In Progress, nested children, cycles.

The chat version ends with a single suggested next action (usually "review and merge, starting with <first PR>"). It never offers to merge.
