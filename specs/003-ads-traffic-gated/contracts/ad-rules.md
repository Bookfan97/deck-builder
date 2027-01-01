# Contract: Ad gate and placement rules

**Gate condition (FR-001)**: `current_traffic >= 10_000 visits` (recorded analytics). Fail → no tasks beyond 1.1 run; feature remains Backlog.

**Placement rules (FR-003)**:

| Placement | Allowed | Forbidden |
|---|---|---|
| Gallery / prebuilt decks below fold | ✅ | — |
| Results pages, below content | ✅ | — |
| Card detail beside images | ❌ (strategy §5 accepted-risk posture) | between thumbnail and Buy CTA |
| Any of the five verbs' surfaces | ❌ | build, search, validate, base analysis, share |
| Deck builder panes | ❌ | protecting the free flow (strategy §6) |

**Pro gating (FR-002)**: `if (isPro) return null` before any slot render *and* before any network fetch.

**Consent (FR-004)**: ad request fires only after consent where required; state persists across visits.

Maps to FR-001..FR-006, SC-001..SC-004 in [spec.md](../spec.md).
