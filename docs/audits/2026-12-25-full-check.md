# Full check — Deck Builder

Verdict: **Findings present.**

| Phase | Verdict and source |
| --- | --- |
| Project design gates | Impeccable exit 0 with zero findings in `app` and `components`. Previously recorded ESLint exit 0 with one warning in `.remember/tmp/last-ndc.ts:1`, TypeScript exit 0, Vitest exit 0 with 283 passed, and `git diff --check` exit 0. Design-taste gate exit 0, `GATE: OFF (no build active)`. |
| QA grill | **Findings present. Interactive disposition pending.** [QA report](../../QA-REPORT.md) |
| Better Interface | **Block.** [Deck history](../ui-audits/2026-12-25-deck-history.md). [Rendered route evidence](../ui-audits/2026-12-25-rendered-routes.md). |
| E2E audit | **gaps present**. [Journey matrix, quality findings and run evidence](2026-12-25-e2e-audit.md) |
| Security audit | **Guidance only. One actionable source finding.** [QA security signals](../../QA-REPORT.md). Guidance-mode focused review closed 2026-12-25: no new confirmed boundary crossing; JSON-LD finding re-confirmed (see below). |
| Check verify | **Failed — premature search announcement.** An isolated Chromium probe observed the empty status with zero requests, then held the mocked first request until the pending status appeared. After an HTTP 500, retry rendered the mocked Lightning Bolt result on request two. |

## Delta from the earlier 2026-12-25 pass

- **Fixed:** Impeccable execution and local app startup gaps. The rerun used a temporary checkout, its own dependency tree, the default bundler, and no project environment files.
- **New:** Independent standards and spec findings, rendered route evidence, 2 affiliate test failures that passed on targeted recheck, and direct runtime confirmation of the premature search announcement.
- **Open since 2026-12-25:** Deck-history truncation, CI persistence gaps, pending-state assertion weakness, authenticated runtime coverage, and a dedicated security review.

## Priorities

1. **Security guidance, new.** Escape user-controlled community JSON-LD before embedding it in HTML.
2. **HIGH — Better Interface, new.** Resolve gallery and card-detail zoom overflow and My Decks code-label contrast.
3. **HIGH — Better Interface, open since 2026-12-25.** Make full history version names available before users choose a restore point.
4. **HIGH — Better Interface, new.** Improve the search field boundary contrast.
5. **QA grill and Check Verify, new.** Only announce empty search results after the request resolves. Handle rejected save and update requests so users can recover.
6. **E2E audit and QA grill.** Investigate why the affiliate checks failed in the full run and passed on targeted recheck. Cover slow and failed states on a second route, expand axe coverage, and assert the retry result. Database-backed persistence and enabled checkout, collection, and history browser journeys remain open since 2026-12-25.

## Verification gaps

All 13 route patterns returned a documented browser response. The follow-up added theme accessibility, reflow, and configuration contrast findings, plus a source finding on reduced motion. GitHub reported no required branch rule for CI on main. The defensive source review identified unsafely serialized JSON-LD on the community page.

Authenticated and database-backed states remain blocked by the absence of sandbox Clerk and Paddle credentials and an isolated, seeded Neon database. The configured database was not exercised. Full keyboard and screen-reader checks and the interactive QA disposition remain open. No application code was changed during the audit.

### Fixture verification follow-up

The targeted Vitest run exited 0 with 120 tests passing across 17 files. It covered billing entitlements, checkout, webhook handling, the customer portal, collection import, deck caps, history, and publishing. The workspace search found the Clerk and Paddle settings only in the environment template. Live provider and database journeys remain unverified.

### Production build follow-up

`npm run build` exited 0 in a temporary copy of the current workspace without project environment files. Next.js 16.5.2 completed compilation, TypeScript checking, and route generation.

### Production HTTP smoke check

**Failed — three soft 404s.** With project environment files absent, the built server returned HTTP 200 alongside the not-found page and Next.js 404 fallback marker for `/collection`, `/decks/audit-missing`, and `/decks/audit-missing/edit`. The disabled deck-history route returned HTTP 404 as expected. The homepage, builder, gallery, and Pro landing page returned HTTP 200. This differs from the earlier development-server observations. The cause of the production-only discrepancy remains unverified.

The production prerender manifest marks all four tested route patterns partially static. The installed Next.js not-found guide states that a not-found result discovered after streaming starts keeps HTTP 200. Combined with the fallback marker in the response body, this explains the observed status behavior. The manifest alone does not explain why history returns a hard 404. Source ordering differs: collection awaits `connection()` before checking billing, detail and edit await the deck lookup, and history checks billing before its first await. These are diagnostic differences, not verified fixes. No parent loading file exists for any of the four routes, and all four already declare `instant = false`.

### Production browser suite

Playwright against `next start` in the isolated workspace exited 1 with **40 passed, 1 failed, 12 skipped** across 53 discovered cases (36.4 seconds). [The dormant collection contract](../../tests/e2e/pro.spec.ts#L42) expected HTTP 404 and received 200, confirming the HTTP smoke result in Chromium. Both affiliate cases that failed in the earlier development run passed. The production run uses the current workspace's tests, so its case count differs from the earlier 50-case run.

### Production keyboard follow-up

**Pass for the sampled builder flow.** Chromium opened import, performed a mocked search, and added the returned card using only the keyboard. [Rendered route evidence](../ui-audits/2026-12-25-rendered-routes.md)

### Security guidance-mode follow-up

**Guidance mode, no files created.** A focused source review re-checked the actionable finding and the main trust boundaries: the community page still embeds user-controlled published deck names via plain `JSON.stringify` into `dangerouslySetInnerHTML` ([app/decks/community/page.tsx:268](../../app/decks/community/page.tsx#L268)); the gallery's identical sink receives only bundled static content, so it is not a boundary crossing. The Paddle webhook verifies the signature over raw bytes and is dormant without a secret. `/api/cards` and `/api/resolve` validate input and enforce Arcjet sliding-window limits. No new confirmed finding. This was guidance mode per the full-check gate, not the six-phase workflow.

### Production screen-reader follow-up

**Premature search announcement confirmed via live-region sampling.** On the production build, the `role="status"` text was observed as **"No cards found." with zero requests in flight**, then **"Searching…"** when the request left, then cleared on result — confirming the Check verify verdict in the announcement channel a screen reader would read. The builder's ARIA structure passed: all landmarks, controls and live regions are named. The theme toggle's visible/accessible name mismatch persists. [Rendered route evidence](../ui-audits/2026-12-25-rendered-routes.md) Real screen readers (VoiceOver/NVDA) remain unverified.
