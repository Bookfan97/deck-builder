# How does dim represent epic structure, ordering, dependencies, and workflow states?

Type: research
Status: resolved
Blocked by: none

## Question

Confirm from the dim MCP tools and dim docs (`docs_search_pages`, tool schemas, a real epic if one exists) whether dim has any native blocking/dependency relation between tickets; how epic subtasks are ordered and listed (`get_ticket`, `list_tickets` parent filtering, `manage_epic_subtasks`); whether subtasks can themselves have children; the actual workflow states and their types (`list_workflow_states`); available labels; how assignment works for a claim; and whether `create_github_branch` ties a ticket to a branch/PR. Report facts only; no design choices.

## Answer

- dim has no native blocking or dependency relation. No MCP tool or field exposes one, and blockers live in markdown `## Blocked by` sections and epic-description tables.
- Subtasks link through a single `parent_id`. No tool lists an epic's children: page `list_tickets`, which is newest first with no parent filter, and filter on the client side. Subtasks have no order field, so order exists only in the epic's prose.
- Types are epic, task and bug. `set_parent` allows any parent, but only one level (epic to child) has been seen; deeper nesting is UNCONFIRMED.
- Workflow states are global: Needs Planning and Backlog (backlog), Todo (unstarted), In Progress (started), Done (completed), Cancelled (cancelled). There is no review or blocked state. Labels are per team ("Dev Site" has `wayfinder:*`), and no read tool shows a ticket's labels.
- Assignment means adding one or more assignees by name or email. There is no atomic claim. `create_github_branch` only creates a git ref in the team's linked repo; it takes no ticket id, records no link and opens no PR.

Findings: ../research/dim-epic-structure.md
