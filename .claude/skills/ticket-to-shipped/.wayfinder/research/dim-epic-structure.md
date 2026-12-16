# dim epic structure, ordering, dependencies and workflow states

Researched 2026-11-10 for ticket `02-dim-epic-ordering-and-states`. Facts only. Every claim cites the dim MCP tool (schema or live read-only call) it comes from. Only read tools were called: `ticketing_list_*`, `ticketing_get_ticket`, `ticketing_get_comments`, `docs_list_pages`, `docs_search_pages`. Nothing was written.

## Sources

- Tool schemas loaded through ToolSearch: `ticketing_get_ticket`, `ticketing_list_tickets`, `ticketing_manage_epic_subtasks`, `ticketing_set_parent`, `ticketing_create_epic`, `ticketing_create_ticket`, `ticketing_list_workflow_states`, `ticketing_list_labels`, `ticketing_create_github_branch`, `ticketing_change_status`, `ticketing_add_assignee`, `ticketing_remove_assignee`, `ticketing_update_ticket`, `ticketing_lookup_by_external_ref`, `ticketing_get_comments`, `ticketing_list_priority_levels`, `docs_search_pages`, `docs_get_page`, `docs_list_pages`, `ticketing_list_teams`.
- The dim MCP server instructions (in the session's system context).
- Live reads: `ticketing_list_workflow_states`, `ticketing_list_teams`, `ticketing_list_priority_levels`, `ticketing_list_labels` (teams "Dev Site" and "GameDesignDoc.Online"), `ticketing_list_tickets` (two pages of 100), `ticketing_get_ticket` for 3663, 3899, 3890 and 3919, `ticketing_get_comments` for 3663, `docs_list_pages`, and `docs_search_pages` for "dependency", "blocked", "epic", "subtask" and "relation".

## 1. Native blocking or dependency relation: NO (none exposed)

- Not one of the ~70 `mcp__dim__*` tools creates, reads or removes a blocks/blocked-by/relates relation. The ticketing tools cover tickets, epics/parent, assignees, labels, comments, cycles, status, members, imports and GitHub branches (tool list in the session).
- The `ticketing_get_ticket` output lists title, description, workflow_state, priority, type, parent_id, team_id, timestamps and assignees. It has no relation or blocker field (schema description, confirmed by the live read of 3919).
- `ticketing_list_tickets` rows have no relation field (live rows: `id, title, type, parent_id, priority, team_id, workflow_state, external_id, external_source, is_template, user_id, created_at, updated_at`).
- In practice, dependencies live as markdown in ticket descriptions. Epic 3663 has a "Blocked by" column in a slice table, and child 3919 has a `## Blocked by` section with "Slice 0 (instrumentation)" (`ticketing_get_ticket` 3663, 3919). Ticket 3890's acceptance criteria say "Record Blocked by sections with real DIM ids and titles; use native controls if available" (`ticketing_get_ticket` 3890), so its author had no native control to hand either.
- dim Docs has nothing on the subject. `docs_search_pages` returned zero hits for "blocked", "epic", "subtask" and "relation". "dependency" hit only two SDK install pages ("Add DIM to a Unity project", "Add DIM to a website"). The org has nine pages in total, none about ticketing (`docs_list_pages`).
- A team label named `dependencies` exists on "Dev Site" (`ticketing_list_labels`). It looks like a GitHub default label, not a relation.
- UNCONFIRMED: whether the dim web UI or database has a relation feature that the MCP does not expose.

## 2. How subtasks are listed and ordered

- The link is one field, `parent_id`, on the child. "Tickets can only have one parent, so adding a ticket already under another epic moves it" (`ticketing_manage_epic_subtasks` schema).
- To attach a child, use `ticketing_manage_epic_subtasks` (`epic_id`, `subtask_ids_to_add`, `subtask_ids_to_remove`) or `ticketing_set_parent` (`id`, `parent_id` or null, optional `type` epic|task|bug) (schemas).
- No tool lists an epic's children:
  - `ticketing_get_ticket` returns `parent_id` but no children array (schema, and live reads of epics 3663 and 3899).
  - `ticketing_list_tickets` has no parent filter. Its filters are team, workflow_state, priority, assignee and include_templates/description/assignees (schema).
  - To enumerate subtasks, page through `ticketing_list_tickets` (optionally filtered by `team`) and filter `parent_id == epic_id` on the client side. Pass `next_cursor` back until it is null (schema and server instructions).
- Ordering:
  - `ticketing_list_tickets` returns tickets "newest first" (by `created_at`, with `id` in the cursor) (schema; the cursor decodes to `{created_at, id}`).
  - Subtasks have no position, rank or sequence field (no such field in any schema or live row).
  - Execution order is expressed only in prose in the epic description. 3663 has a numbered "Build sequencing" list and a "Slice / Blocked by" table (`ticketing_get_ticket` 3663).

## 3. Nesting depth

- `type` is one of `epic | task | bug` (`ticketing_set_parent` schema; live rows show all three).
- `ticketing_set_parent` takes any ticket id as `parent_id`, and no schema limits the parent to epics or the depth to one level. `ticketing_create_ticket` says "use ticketing_set_parent to nest it afterwards" (schemas).
- Every child observed (parents 3663, 3899, 3908, 3843, 3852, 3865, 3859, 3861, 3819) has an epic as its parent, and no epic observed has a parent. All epics read show `parent_id: null`.
- UNCONFIRMED: whether a task can have children, or an epic can sit under an epic. The schema allows it, but no live example was found and testing would need a write.

## 4. Workflow states and types (`ticketing_list_workflow_states`)

These are global, not per team. The tool takes no team argument.

| position | name | type | id |
| --- | --- | --- | --- |
| 0 | Needs Planning | backlog | 17 |
| 1 | Backlog | backlog | 1 |
| 2 | Todo | unstarted | 2 |
| 3 | In Progress | started | 3 |
| 4 | Done | completed | 4 |
| 5 | Cancelled | cancelled | 5 |

- New tickets start in "the default (lowest-position) workflow state" (`ticketing_create_ticket` schema), which is Needs Planning by position. UNCONFIRMED: the live tickets created through MCP sit in Backlog or Todo, so the effective default may differ.
- `ticketing_change_status` moves a ticket by state name, matched ignoring case. A wrong name returns `WORKFLOW_STATE_NOT_FOUND` with `valid_values` (schema).
- There is no "In Review" or "Blocked" state.
- Epic status is not derived from its children. Epic 3663 is In Progress, and a comment on it records that children marked Done did not reflect what was actually implemented (`ticketing_get_comments` 3663, comment 3894). UNCONFIRMED: whether dim ever rolls up epic state automatically.
- Priorities: Urgent (0), High (1), Medium (2, the default), Low (3) (`ticketing_list_priority_levels`).

## 5. Labels

- Labels are per team. `ticketing_list_labels` requires `team` and returns `{id, name, color}`. `ticketing_add_label` and `ticketing_remove_label` address labels by name (schema).
- "Dev Site" (team 7) has: bug, dependencies, documentation, duplicate, enhancement, good first issue, help wanted, invalid, javascript, question, wayfinder:grilling, wayfinder:prototype, wayfinder:research, wayfinder:task, wontfix.
- "GameDesignDoc.Online" (team 5) has none.
- Ticket rows and `get_ticket` do not return labels (no labels field in either output).
- UNCONFIRMED: how to read a ticket's labels, or filter tickets by label, through the MCP. No read tool exposes either.

## 6. Assignment (claiming)

- `ticketing_add_assignee` (`id`, `assignee_name`) takes a display name, email or "first last". `ASSIGNEE_AMBIGUOUS` means retry with an email. `ticketing_remove_assignee` returns `ASSIGNEE_NOT_ASSIGNED` if that person is not on the ticket (schemas).
- A ticket can have several assignees: `assignees` is an array of `{user_id, display_name}` (`ticketing_get_ticket` schema; 3919 shows `[{display_name: "Noah Day", ...}]`).
- `ticketing_list_tickets` has an `assignee` filter and `include_assignees` (schema).
- No tool does an exclusive or atomic claim, and no lock or claimed-by field exists. Adding an assignee does not change status. Status is a separate call (schemas). UNCONFIRMED: whether add_assignee is idempotent when the person is already assigned.
- `ticketing_work_me` and `ticketing_work_home` summarise "what should I work on" (server instructions).

## 7. `ticketing_create_github_branch`

- Inputs: `branch_name` (required), `base`, `repo_full_name`, `team_id`. There is no ticket-id input (schema).
- Behaviour: "Looks up the team's linked repository and calls the GitHub API to create a new branch (git ref) based on the default branch or a specified base branch. Returns the new branch name, URL, and base branch used" (schema).
- So, from the schema, it only creates a git ref in the team's linked repo. It does not record a link on any ticket and does not open a PR. The description's "from a ticket" refers to naming, for example `feature/42-my-ticket`.
- `ticketing_get_ticket` has no branch or PR field.
- UNCONFIRMED: whether dim separately links PRs or branches to tickets from the name (for example a `DEF-<id>` pattern through a GitHub webhook). In practice PR links appear only as URLs in comments (`ticketing_get_comments` 3663: "PR [#352](...) is open against `dev`").

## Other facts relevant to an orchestrator

- Ticket keys look like `DEF-<id>`. Tools take the numeric id (`ticketing_get_ticket` schema).
- `ticketing_update_ticket` replaces the whole description and cannot change status or parent (schema).
- `external_source` and `external_id` give a per-team unique reference, which `ticketing_lookup_by_external_ref` resolves to one ticket or null. Use this for idempotent mapping, for example from a local wayfinder ticket (schema).
- Comments are returned oldest first and support replies through `parent_comment_id` (`ticketing_get_comments` schema).
- Write tools need a read_write API key (server instructions).
