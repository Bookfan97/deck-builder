# Domain QA

Verdict: **Findings present. Interactive disposition pending.**

Scope: project ADRs and the current working tree. The project has a domain glossary in `GLOSSARY.md` and seven ADRs under `docs/adr/`. ADR 0005 already records the pending Neon transaction verification for history retention and restore.

- Fallow dead-code reported 14 issues and exited 1 because 12 met its configured error threshold. It reported zero circular dependencies and zero unresolved imports. The counts are tool findings. Framework entry points and public exports require individual validation.
- Fallow duplication reported nine groups and 4.29% duplicated lines. Health scored 71.2 (B), with zero threshold findings. The coverage-gap scan ran. Its output does not establish coverage of the documented journeys.
- Fallow security reported 31 static candidates. The defensive source review below grouped the candidates by data flow. The separately packaged security-review workflow was unavailable.
- Independent standards and spec reviews compared the working tree to HEAD. The spec was subsequently verified against [NDA-389](https://linear.app/ndaygamedev/issue/NDA-389/feedback-primitives-unified-loading-error-and-empty-states-across-all).
- Search announces an empty result before issuing a request. The browser displayed “No cards found” with zero requests recorded. The debounce sets the pending state only when the timer expires. [deck-builder.tsx:105](components/deck-builder.tsx#L105) and [deck-builder.tsx:278](components/deck-builder.tsx#L278)
- A rejected save or update leaves the Save/Update control in its pending state. The awaited action can reject before the handler clears the pending flag or displays the retry control. This is a source finding. [deck-builder.tsx:178](components/deck-builder.tsx#L178)
- The retry test asserts a list that is always mounted and an alert the handler clears before it receives the second response. The empty test can pass on the premature announcement. [states.spec.ts:54](tests/e2e/states.spec.ts#L54) and [states.spec.ts:65](tests/e2e/states.spec.ts#L65)
- NDA-389 requires slow, failed, and empty E2E states on at least two routes and axe coverage on touched routes. The new tests exercise all three states on the builder and only the empty state on the catalog. Axe runs on four routes. [states.spec.ts:16](tests/e2e/states.spec.ts#L16) and [a11y.spec.ts:4](tests/e2e/a11y.spec.ts#L4)
- The required UI registry and progress tracker updates are missing from the diff. [ui-registry.md:3](context/ui-registry.md#L3) and [progress-tracker.md:40](context/progress-tracker.md#L40)
- A defensive source pass found that the changed history and collection pages still check entitlement before reading protected content. This covers those render paths only. The dedicated security-review workflow remains unavailable.


## Defensive security source review

**Finding: published deck names reach a raw JSON-LD script.** The deck input validator accepts user-controlled names. The community page takes names from the published results, serializes them with plain `JSON.stringify`, and inserts the result using `dangerouslySetInnerHTML`. Escape HTML-sensitive characters in JSON-LD serialization before embedding it, following the framework guidance. The same raw rendering pattern in the gallery currently receives bundled content. [Deck validation](lib/decks.ts#L57) · [Community data flow](app/decks/community/page.tsx#L85) · [Script rendering](app/decks/community/page.tsx#L182) · [Next.js JSON-LD guidance](https://nextjs.org/docs/app/guides/json-ld)

- **19 framework redirect candidates.** The reviewed destinations have local path prefixes. The claim and community actions encode the edit token. Validate IDs before constructing all redirect destinations. The review did not establish an external redirect.
- **One portal navigation candidate.** The URL originates in a Paddle customer portal response for the authenticated user's subscription. It is not taken directly from a request parameter. Restricting the URL to the expected Paddle origins provides defense in depth. [portal.ts](lib/billing/portal.ts)
- **Eight fetch candidates.** The two builder calls use same-origin routes in the browser. The reviewed server call sites construct URLs with fixed Scryfall or TCGdex origins. The review did not establish caller control of a destination origin.
- **One regular-expression candidate.** The pattern is constructed from the static keyword list. User card text is the string being matched. [suggestions/index.ts](lib/suggestions/index.ts#L34)

These are source findings. Live third-party and authenticated behavior remain unverified.
