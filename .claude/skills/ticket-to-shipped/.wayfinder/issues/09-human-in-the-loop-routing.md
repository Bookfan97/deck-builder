# When does the run stop for the human, and how do child questions reach them?

Type: grilling
Status: resolved
Blocked by: 04

## Question

Which events halt or pause the run (develop routing to /architect, verify failing on a scope question, a failing baseline check, ambiguous ordering), how a question raised inside a child reaches the human, and whether other subtasks keep going meanwhile.

Context (from 'Should each subtask be delegated to ticket-to-shipped as-is...'): the standing goal is a run that proceeds automatically until the epic is complete. A worker signals a pause through its worker result `outcome` (`blocked` / `needs-human`) and `open_questions[]`. Decide which events halt only the affected subtask and which halt the whole run.

## Answer

Resolved 2026-11-10. **Decision delegated** (the user said "use best judgment"). Principle: **front-load the human, then never stop the whole run.** Each pause holds only the affected subtask and what depends on it.

- **Pre-flight (orchestrator, before any dispatch):** the only point where the whole run may stop. It stops on:
  - missing `CONTEXT.md` / `docs/adr/` (ticket-to-shipped's Stage 0 rule)
  - an epic with no eligible subtasks
  - required checks already failing on the default branch in a way that would block every subtask. Failures clearly unrelated to the subtasks are recorded and the run continues, following ticket-to-shipped's baseline rule.
  - Ambiguous ordering does **not** stop the run: the run plan decides conservatively (see 'How are dependencies...').
- **A question inside a worker:**
  - develop (including a route to `/architect`) and the worker itself ask through `AskUserQuestion`.
  - The stage Agents (verify, code-review) can't ask. They return the question in their report, and the worker asks it.
  - The question becomes a pending request on the worker's T3 thread.
- **Who answers:**
  - The orchestrator answers a pending question itself (`t3_pending_request respond`) only when the answer is a *fact* stated in the repo's docs, ADRs, glossary, the epic or the subtask. It cites the source in its reply.
  - It never answers design, product or scope questions. Those stay pending in the worker thread for the human, who answers directly there.
  - Then: a `needs-human` comment on the subtask (per the dim protocol), plus a `PushNotification` to the user with the question and the thread link. The worker resumes when the human answers.
  - verify failing on a scope question (not a bug) takes this same path.
- **Meanwhile:** every other dispatchable subtask keeps going. Dependents of a paused subtask wait. A `failed` or `blocked` subtask makes its dependents blocked.
- **Permission prompts:** none expected. Workers inherit `full-access`.
- **Run end:** when nothing is dispatchable and no worker is working, the orchestrator posts the rollup. Subtasks still waiting on the human are listed with thread links. How the run picks back up once they're answered is the 'Resume' patch in Not yet specified.
- **Retries:** none automatic. A worker's own debug loop is the retry. A `failed` outcome is final for this run.
