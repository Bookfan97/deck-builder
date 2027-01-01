# Contract: Launch checklist

| # | Gate | Evidence | Blocker path |
|---|---|---|---|
| 1 | Vercel account usable (fair-use clear) | deploy succeeds | NDA-299 — escalate, stop |
| 2 | Production env vars complete (vs `.env.example`) | env diff listed | missing var → file bug, stop |
| 3 | Live URL serves real data | screenshot + data probe | bug |
| 4 | Smoke sweep overall pass | link report.md (feature 002) | failures already bugs per 002 |
| 5 | Error observable | test error captured in tracker | fix wiring bug (NDA-304 was Done — verify) |
| 6 | E2E happy paths, MTG + Pokémon, on prod | CI/run logs | bug |
| 7 | No pokemontcg.io remnants | search + behavior probe | bug (ADR 0003 regression) |
| 8 | Fully free posture: no paywall path active | code search + UI probe | bug (FR-002) |

Launch report = all 8 rows with verdicts + links. Order is dependency order; a stop at1 or 2 halts the rest.

Maps to FR-001..FR-006, SC-001..SC-005 in [spec.md](../spec.md).
