<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

## Read Before Anything Else

Read in this exact order before any implementation:

1. context/project-overview.md
2. context/architecture.md
3. context/ui-tokens.md
4. context/ui-rules.md
5. context/ui-registry.md
6. context/code-standards.md
7. context/library-docs.md
8. context/build-plan.md
9. context/progress-tracker.md

## Rules That Never Change

- Never use hardcoded hex values or raw Tailwind color classes
- Update `progress-tracker.md` and `ui-registry.md` after every feature
- Before any third party library — load its installed skill first,
  then read `context/library-docs.md` for project-specific rules
- If the same problem persists after one corrective prompt —
  stop immediately and run /debug

## Available Skills

- `/architect` — before any complex feature. Think before building.
- `/feature-plan` (its "too big for one session" arc) — before a big, foggy effort spanning many sessions. Charts a decision map, resolves each decision at the right weight, then hands off build-ready tickets.
- `/ticket-to-shipped` — to implement a single ticket end to end. Composes develop, test, verify, code-review, and sync, clearing context at each real boundary.
- `/sync` — after any new UI component or completed change. Capture patterns and keep AGENTS.md current.
- `/code-review` — before demo or when something feels off.
- `/debug` — when something breaks after one failed correction.
- `/handoff` — when a feature spans multiple sessions, to compact progress into a document the next session picks up from.
