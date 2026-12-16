# What can T3 child execution actually do?

Type: research
Status: resolved
Blocked by: none

## Question

For running one subtask end to end in a fresh context, what are the real capabilities and limits of (a) the native Claude `Agent` tool (foreground/background, `isolation: worktree`), (b) T3 `delegate_task` (worktree isolation, background, `next` follow-up, provider/model options), and (c) separate T3 threads (`t3_thread_launch` / `create_threads` with `workspaceStrategy`)? Specifically: can the child invoke skills (e.g. /develop, /verify, /code-review) and nested subagents; can the child ask the human a question mid-run and how does that surface; how results come back to the orchestrator; whether the child can open PRs and use the dim MCP; concurrency limits; and how the human can watch or intervene.

## Answer

- Native `Agent`: can use skills (via the Skill tool) and nest up to 3 levels. It has **no AskUserQuestion**, so it cannot ask the human anything. Only permission prompts surface. 20 can run at once. It inherits MCP (dim included). `isolation: worktree` branches from the default branch, not HEAD, and the worktree is removed if unchanged.
- `delegate_task`: a fresh T3 child thread that gets only `task`. It *can* raise questions: the parent answers them via `t3_pending_request`, but only the human can grant permission approvals. Defaults to async: the parent is woken, then reads the result with `task_status`. Supports nesting (`waiting_for_children`). `isolation:'worktree'` checks out from the parent commit, "for a separate checkout or PR per child". No concurrency cap is published (UNCONFIRMED).
- T3 threads: full top-level threads the human can watch and steer (`t3_thread_send`/`steer`/`queue`, `interrupt`). The parent gets results by polling with `t3_thread_wait` + `t3_thread_read`. `workspaceStrategy` supports root, worktree (from `baseRef`) and existing_worktree. Batches are capped at 20.
- `ticket-to-shipped` is `disable-model-invocation: true`, so no child can invoke it through the Skill tool. PRs go through the `gh` CLI (the GitHub MCP is down) plus T3 `link_pull_request`.

Findings: ../research/t3-child-execution.md
