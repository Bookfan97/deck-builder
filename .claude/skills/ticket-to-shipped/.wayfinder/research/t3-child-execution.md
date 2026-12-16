# T3 child execution capabilities (research for ticket 01)

Date: 2026-11-10. Facts only, no design choices. Nothing was launched or changed while gathering them.

## Sources

- **[S1] Tool schemas**: the live `mcp__t3-code__*` schemas loaded via ToolSearch in this session: `delegate_task`, `orchestrator_capabilities`, `t3_thread_launch`, `create_threads`, `task_status`, `task_cancel`, `t3_thread_wait`, `t3_thread_send`, `t3_thread_read`, `t3_thread_list`, `t3_thread_interrupt`, `t3_pending_request`, `t3_queue`, `t3_background_wait`, `t3_worktree_handoff`, `t3_worktree_status`, `t3_thread_configure`, `link_pull_request`. Also the native Claude Code `Agent` / `SendMessage` tool descriptions.
- **[S2] Live call**: `orchestrator_capabilities` output (read-only).
- **[S3] Claude Code docs**: https://code.claude.com/docs/en/sub-agents. The fetch returned the first ~40k of ~117k characters verbatim. The rest came back as a model summary, so claims from that part are marked *(doc-summary)*: they are reliable in substance but not quoted verbatim.
- **[S4] Direct observation**: what a native `Agent` subagent running inside T3 Code (the agent that wrote this file) actually has in its own session.
- **[S5] Local files**: `~/.claude/skills/*/SKILL.md` frontmatter and `~/.t3/worktrees/`.
- T3 Code public docs: **not consulted**. Every T3 claim below comes from S1, S2 and S4 only.

---

## 1. Can the child invoke skills (/develop, /verify, /code-review)?

| Vehicle | Answer | Source |
|---|---|---|
| Native `Agent` | **Yes.** The docs say: "Subagents can still invoke unlisted project, user, and plugin skills through the Skill tool." The `skills` frontmatter field also preloads a skill's full content into the subagent. A skill with `disable-model-invocation: true` cannot be invoked by the model or preloaded. | S3 (verbatim + doc-summary), S4: this subagent has the `Skill` tool and used it |
| `delegate_task` | **Likely yes, UNCONFIRMED.** A Claude child is a full Claude Code session (`providerInstanceId: claudeAgent`) that gets "only `task`. No parent history." Nothing in the schema restricts its tools. | S1, S2 |
| T3 threads | **Likely yes, UNCONFIRMED.** A thread is an ordinary top-level T3 session, the same kind as the user's own thread. | S1 |

Relevant local fact: `ticket-to-shipped/SKILL.md` has `disable-model-invocation: true`, so **no child can call it through the Skill tool**. It is user-invocable only. The stage skills (develop, test, check, code-review, sync, debug, architect) have no such flag. [S5]

## 2. Nested subagents

- **Native `Agent`**: yes, by default up to **3 layers** below the main conversation. At the depth limit, `Agent` is withheld (forks excepted). `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` changes the limit, and `=1` disables nesting. It can also be blocked per agent through `tools` / `disallowedTools`. [S3 doc-summary] Observed: this depth-1 subagent has the `Agent` tool, and also the T3 `delegate_task` tool. [S4]
- **`delegate_task`**: yes. `task_status.workState` includes `waiting_for_children`, and the description says "A finished turn with live child work is not done." `task_cancel` "Stops ... its delegates." `t3_thread_wait` has `untilDelegatedWorkSettled`. [S1] Depth limit: **UNCONFIRMED.**
- **T3 threads**: a thread can delegate and launch further threads, because it has the same toolset as any session (`t3_thread_launch` has a `delegatedFrom` field). [S1] Limits: **UNCONFIRMED.**

## 3. Can the child ask the human mid-run, and how does it surface?

- **Native `Agent`**: **No clarifying questions.** `AskUserQuestion` is removed from every subagent. [S3 doc-summary] Observed: this subagent has no `AskUserQuestion` tool. [S4] **Permission prompts** do surface. A background subagent's prompt appears in the main session, naming the subagent. The user can approve it, or press Esc to deny that one call without stopping the subagent. [S3 doc-summary] How T3 Code renders those prompts for a native subagent is **UNCONFIRMED**. In `full-access` / bypass mode no prompts occur.
- **`delegate_task`**: **Yes, questions exist.** In `mode:'wait'`: "A question or approval ends the wait." `runtimeMode`: "Narrow modes pause for human approval, not read-only." [S1] The parent can list and answer pending questions with `t3_pending_request` (`list` / `read` / `respond`), but "approvals are not listed" and it "cannot approve a permission request". Only the human can approve a permission request. [S1] Where the question shows up in the T3 UI (child thread view, notification) is **UNCONFIRMED**. Presumably it appears in the child's own thread.
- **T3 threads**: same mechanism. `t3_pending_request` takes any `threadId`. A thread is a normal top-level thread, so its questions show in that thread in the sidebar. [S1] UI specifics: **UNCONFIRMED**.

## 4. How results come back to the orchestrator

- **Native `Agent`**: the child's final message comes back as the tool result (foreground) or as a completion notification on a later turn (background, which is the default here). The parent receives an agent ID and can resume the child with `SendMessage` (`to: <id>`), keeping its context. [S1 Agent/SendMessage schema, S3 doc-summary] The final report is not shown to the user. [S1] Transcripts are stored at `~/.claude/projects/{project}/{sessionId}/subagents/agent-{id}.jsonl`. [S3 doc-summary]
- **`delegate_task`**: returns a `taskId`. The default `mode` is `'async'`, and its completion wakes the parent: "Do not call it on a running task before its completion wakes you." `task_status` gives `workState` (`working` / `waiting_for_children` / `result_available`) and `summary` (the final result), and reading it "marks it delivered". `mode:'wait'` blocks for up to `timeoutMs` (default 10 min), and a timeout does not cancel the child. [S1] `t3_background_wait` keeps the parent thread showing "Working" while tasks run (Claude only). [S1] Follow-up: `t3_thread_send` to a *finished* child thread "starts a fresh task and returns its `taskId`". Whether it keeps the prior conversation in that thread is **UNCONFIRMED**, though it is likely, since it is the same thread. [S1]
- **T3 threads**: no push result. The parent polls or blocks with `t3_thread_wait` (an idle thread returns at once; on timeout, call again or end the turn), then reads output with `t3_thread_read` (messages or activity, paginated). Reading a child's final result marks it delivered. [S1]

## 5. PR creation and dim MCP access in children

- **PRs**: every vehicle has a shell, so `git` / `gh pr create` work if `gh` is authenticated (standard tool access, not verified by running it). The GitHub MCP plugin **failed to connect** in this session (400 auth header), so PRs currently need the `gh` CLI. [S4] T3 adds `link_pull_request` (it "settles the thread on merge"), `watch_pull_request`, and `read_pull_request_guide`. `task_cancel` also stops a delegate's "PR watches", so delegates can hold PR watches. [S1] `delegate_task` `isolation:'worktree'` is described as being "for a separate checkout or PR per child". [S1]
- **dim MCP**: **Native `Agent`**: subagents inherit the main conversation's MCP tools (narrowed by `tools`/`disallowedTools`), and background subagents "keep every MCP tool". [S3 doc-summary] Observed: this subagent has all `mcp__dim__ticketing_*` tools available (deferred) and the `mcp__t3-code__*` tools. [S4] **`delegate_task` / threads**: dim is configured at user level, so a Claude child should load it. **UNCONFIRMED** (not exercised).

## 6. Concurrency limits

- **Native `Agent`**: 20 concurrent subagents per session by default. The 21st fails with `Concurrent subagent limit reached`, and Claude is told not to retry. `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` changes the limit. There is no cap on the total number over a session. [S3 doc-summary]
- **T3**: `orchestrator_capabilities.features.maxBatchThreads = 20`, and `create_threads` allows `maxItems: 20` per call. [S1, S2] Concurrency caps on `delegate_task`: **UNCONFIRMED**, since none appears in the schema or capabilities. Provider rate limits apply in practice.

## 7. How the human can watch and intervene

- **Native `Agent`**: in the Claude Code CLI there is a running-agents panel below the prompt (Enter opens a fork's transcript), and `/tasks` lets you open a finished background subagent's transcript. [S3 doc-summary] The parent can stop a subagent with `TaskStop` and steer it with `SendMessage`. Whether **T3 Code's UI** shows native subagent transcripts is **UNCONFIRMED**. `orchestrator_capabilities.features.appOwnedSubagents: true` and `t3_thread_list.includeSubagents` hint that T3 tracks subagents as threads, but which kind (native or delegate) is unconfirmed. [S2, S1]
- **`delegate_task`**: the child runs in its own T3 thread. `t3_thread_list includeSubagents` lists such threads, `t3_thread_read` reads them, and `t3_thread_send` steers, queues or restarts them. The human can presumably open that thread and type in it (**UNCONFIRMED** in the UI). Stop: `task_cancel` (`t3_thread_interrupt` is not for delegates). The `runtimeMode` `approval-required` / `auto-accept-edits` options make the child pause for human approval. Modes cannot exceed the parent's. [S1]
- **T3 threads**: these are full top-level threads in the sidebar, the same as any thread the user opens. Controls: `t3_thread_send` (`auto` / `queue` / `steer` / `restart`), `t3_queue` (edit, reorder, cancel, or promote queued messages), and `t3_thread_interrupt` (`stop`). [S1]

## 8. Worktree behavior

- **Native `Agent` `isolation: worktree`**: "a temporary git worktree ... branched by default from your default branch rather than the parent session's `HEAD`. The worktree is automatically cleaned up if the subagent makes no changes." Bash runs inside the worktree, and a command that resolves to the main checkout fails. [S3 verbatim] Location: **UNCONFIRMED** (the docs defer to /docs/en/worktrees).
- **`delegate_task` `isolation`**: `'shared'` (the default) uses the parent checkout. `'worktree'` makes a "new prepared checkout from the parent commit". "Uncommitted edits stay out." [S1] "Prepared" probably means the project setup script runs: **UNCONFIRMED**. Branch naming and cleanup: **UNCONFIRMED**. T3 worktrees live under `~/.t3/worktrees/<project>/`. [S5]
- **`t3_thread_launch` `workspaceStrategy`**: `root` (the default) uses the project checkout, "not your worktree". `worktree` makes a new checkout from `baseRef`, with optional `branch` and `startFromOrigin`. `existing_worktree` binds `worktreePath`. To stack work: pass the parent branch as `baseRef` with `startFromOrigin:false`. Uncommitted edits are not copied. [S1]
- **`create_threads`**: no workspace option. It is "in this checkout", and project, branch and worktree are inherited. It is "Not delegation". There are up to 20 threads per call, each with its own model and modes. [S1]
- **`t3_worktree_handoff`**: moves the *current* thread into a new worktree. It ends the live session, and an optional `continuationPrompt` resumes the work. The worktree survives thread deletion. [S1]

## 9. Provider / model options

`delegate_task.target` and `create_threads.target` take `providerInstanceId`, `model` and `options` (for example `{effort:'max'}`). `t3_thread_launch` takes `modelSelection`. All three inherit from the parent when the field is omitted. Cross-provider children are allowed: Claude (Opus/Sonnet/Fable/Haiku 5.x), Codex, OpenCode, Copilot, Junie and MiniMax are enabled, and Cursor, Grok, Antigravity, fx, Muse and Pi are disabled. The parent runs `full-access`, and a child's runtime mode "above yours is rejected". [S1, S2]
