# epic-to-shipped vocabulary

**Epic**: the dim parent ticket whose required direct-child scope must be implemented before one final PR is opened.

**Subtask**: a direct child of the epic; the unit assigned to a worker.

**Run**: an invocation and its event-driven continuations, until the epic PR is merge-ready or unfinished work is explicitly reported.

**Orchestrator**: plans dependencies, claims tickets, dispatches workers, owns tracker state, composes the epic and publishes its single PR.

**Worker**: a fresh-context execution implementing, testing, verifying and reviewing one subtask on a pushed branch. It never creates a PR.

**Per-subtask pipeline**: develop/test → fresh verification/debug → fresh review with confirmed findings applied → commit/push and worker result. Per-ticket sync and PR creation are disabled by this caller.

**Worker result**: a structured result containing ticket, branch, immutable base/head SHAs, checks, evidence, questions and follow-ups. Outcomes are branch-ready, blocked, needs-human or failed.

**Branch-ready**: implementation is committed, pushed, verified and reviewed at a recorded head. Dependents may use it immediately; no PR or merge is needed.

**Run plan**: every direct child, its eligibility, declared/inferred dependencies, branch bases, baseline evidence and parallel cap, recorded before dispatch.

**Completion gate**: all required child scope is branch-ready or demonstrably implemented already. Cancelled/explicitly superseded scope may be excluded; unexplained skips and unfinished required work block publication.

**Integration**: compose all required heads into one epic branch, sync knowledge there, and verify/review the complete final change against epic acceptance criteria.

**Awaiting-checks**: the single epic PR exists after local completion, but hosted gates are pending. The orchestrator owns its watch.

**Merge-ready**: the final epic PR is open and required gates pass at its verified/reviewed head. Never means merged or tracker Done.

**Merged**: under an explicit merge grant only, the orchestrator merged the epic PR through `full-send`'s merge gate; the epic and its subtasks then move to Done.

**Partial run**: required work remains failed, blocked, needs-human or unstarted. Preserve branches and report every remaining ticket; create no PR.

**Recovery**: evidence-driven work that removes a prerequisite or technical failure so required epic work can continue. Repeating an unchanged failed attempt is not recovery.

**Waiting for input**: required work cannot progress without a specific external decision, access or owner action. The epic remains unfinished and its continuation state is retained.
