# Issue tracker: Linear

Issues for this repo live in the Linear workspace. Use the Linear MCP tools for all operations.

## Conventions

- **List teams**: `list_teams` — use the returned team key/ID for `team` inputs.
- **List statuses**: `list_issue_statuses` for the team before filtering or setting a status.
- **List labels**: `list_issue_labels` for the team before using labels.
- **Create an issue**: `save_issue` with `team` (required), `title`, `description`, optional `priority`/`label`.
- **Create a project**: `save_project` — use for epics/milestones (e.g. the build-plan phases).
- **Read an issue**: `get_issue` with the identifier (e.g. `ENG-123`).
- **List issues**: `list_issues` — structured filters (assignee, status, project, cycle, keyword query); paginate with the returned cursor.
- **Update an issue**: `save_issue` with the issue `id` and only the fields to change.
- **Comments**: `list_comments` to read; add via the comment tool with the issue ID.
- **Set assignee**: use the assignee field on save, or `me` for the authenticated user.

## When a skill says "publish to the issue tracker"

Create a Linear issue with `save_issue` (or a project for epics).

## When a skill says "fetch the relevant ticket"

Run `get_issue` with the issue identifier.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a Linear project (or a parent issue) with **child** issues as sub-issues.

- **Map**: a project or parent issue holding the Notes / Decisions-so-far / Fog body in its description.
- **Child issue**: linked to the map as a sub-issue; put `Part of <map identifier>` at the top of the description. Record `Type:` as `research`/`prototype`/`grilling`/`task` when the ticket is a wayfinder type.
- **Blocking**: use `Blocked by: <identifier>` in the description; Linear blocking links where available.
- **Frontier query**: list the map's open sub-issues, drop any with an open blocker or an assignee; first in map order wins.
- **Claim**: assign the issue to the driving dev — the session's first write.
- **Resolve**: comment with the answer, move to a done status, append a context pointer to the map's Decisions-so-far in a new comment.
