# Rendered route evidence — Deck Builder

Verdict: **Block.** The sampled builder route has two HIGH findings.

The isolated Chromium pass inventoried all 13 page patterns. Eleven URL probes returned a response, and none of those documents overflowed horizontally at 320, 768, or 1280 px at capture time. This is a viewport check. The detailed interface review sampled the deck builder and the history report covers a source finding on the protected route.

| Route | Result |
| --- | --- |
| `/`, `/affiliate-disclosure`, `/cards`, `/cards/pokemon/sv03-001` | HTTP 200 |
| `/decks`, `/decks/new`, `/decks/gallery`, `/pro` | HTTP 200 |
| `/decks/community` | HTTP 200. Capture was too early to establish final content. |
| `/collection`, `/decks/audit-missing` | HTTP 404 in the isolated environment |
| `/decks/audit-missing/edit`, `/decks/audit-missing/history` | Browser capture interrupted when the test runner shut down its server. Playwright separately exercised the history-disabled case. |

## Deck builder

- **HIGH, writing and accessibility.** The builder announces “No cards found” before sending the first query. The live browser probe confirmed zero requests when the message appeared. Gate the empty message on a completed response for the current query. [deck-builder.tsx:105](../../components/deck-builder.tsx#L105)
- **HIGH, color and accessibility.** The search field boundary measured 1.26:1 against its white fill in the captured light theme. The boundary provides the visual field outline. [deck-builder.tsx:220](../../components/deck-builder.tsx#L220) and [globals.css:70](../../app/globals.css#L70)
- **MEDIUM, typography.** The capture renders the page in a serif face. The sans token maps to itself while the layout sets a separate Geist variable. [globals.css:10](../../app/globals.css#L10) and [layout.tsx:13](../../app/layout.tsx#L13)
- **MEDIUM, disclosure affordance.** The import trigger has an accessible expanded state, but the initial visible label provides no disclosure indicator and relies on hover styling. [import-dialog.tsx:109](../../components/import-dialog.tsx#L109)

Rendered evidence covers the initial light-theme layout and the independently exercised search flow. Other routes received the status and overflow probes listed above. Full keyboard, zoom, dark-theme contrast, motion, and authenticated-state checks remain open.

## Follow-up across all 13 route patterns

Chromium completed the response, first-Tab, and axe WCAG A/AA scans in both theme classes across all patterns. The first Tab reached the Deck Builder home link on every page. The CSS reflow probe used a 640 px viewport and 200% page zoom. This approximates reflow at 320 CSS px. A complete keyboard walk and screen-reader testing remain unverified.

| Page checked | Render result | Findings |
| --- | --- | --- |
| Home | 200 | Shared theme control |
| Affiliate disclosure | 200 | No axe violations in this capture |
| Card catalog | 200 | Shared theme control |
| Pokémon card detail | 200 | Shared theme control and zoom overflow |
| My decks | 200, accounts disabled | Shared theme control and light-theme code-label contrast |
| Deck builder | 200 | Shared theme control and detailed findings above |
| Community | 200, streamed error boundary | Shared theme control. Populated state needs an isolated database. |
| Gallery | 200 | Zoom overflow |
| Collection | 404, billing disabled | Shared theme control. Enabled collection not exercised. |
| Pro | 200, billing disabled | Shared theme control. Enabled checkout not exercised. |
| Deck detail | 404, missing ID | Shared theme control. Saved-deck state not exercised. |
| Deck edit | 404, missing ID | Shared theme control. Editable saved-deck state not exercised. |
| Deck history | 404, billing disabled | Shared theme control. Pro-owner state not exercised. |

- **HIGH, layout.** At 640 px and 200% CSS zoom, the gallery document measured 855 px wide and the Pokémon detail document measured 770 px wide. The Buy on TCGplayer link extended past the viewport. Check intrinsic widths in the detail's responsive flex layout and the gallery's card headings and filter group. [Card detail layout](../../app/cards/%5Bgame%5D/%5Bid%5D/page.tsx#L81) · [Gallery card layout](../../components/gallery-index.tsx#L40)
- **MEDIUM, accessibility.** Axe confirmed that the visible theme action name “Dark” or “Light” is missing from the accessible name “Toggle theme”, making the displayed command unreliable for voice control. [Theme toggle](../../components/theme-toggle.tsx#L20)
- **HIGH, color.** My Decks configuration labels measured 4.34:1 against their muted backgrounds in light mode, below the 4.5:1 threshold for the rendered 14 px text. [My Decks configuration hint](../../app/decks/page.tsx#L38)
- **HIGH, motion, source finding.** Shared skeletons apply an infinite pulse without a reduced-motion variant. A route transition with the skeleton mounted was not captured. [Skeleton](../../components/ui/skeleton.tsx#L8)

### Production keyboard follow-up

**Pass for the sampled builder flow.** Using only Tab, Enter, and typing in Chromium against `next start`, the operator opened the import controls, reached the search input, requested a mocked Lightning Bolt result, and activated “Add Lightning Bolt to deck.” The card appeared in both results and the deck. This exercised the keyboard path through those controls. Screen-reader announcements and other route journeys remain outside this check.

### Production screen-reader / live-region follow-up

**Premature announcement confirmed in the announcement channel itself.** On the production build, a sampler reading every `[role="status"]` and `[aria-live]` element recorded this sequence while the first search request was held open: **"No cards found." → "Searching…" → (cleared on result)**. "No cards found." was announced with zero requests in flight, then "Searching…" followed after the request left — the reverse of the correct order. [deck-builder.tsx:195](../../components/deck-builder.tsx#L195)

**ARIA structure pass.** An `ariaSnapshot` of the builder shows named landmarks (`banner`, navigation "Main", region "Card search", region "Deck list", `contentinfo`), a named `searchbox "Search cards"`, named `combobox "Game"` / `combobox "Format"` options, named buttons, and a `status` live region for the empty deck. Two observations: the theme button's accessible name is "Toggle theme" while its visible text is "Dark" (the mismatch recorded in the earlier pass), and an empty `alert` node is permanently mounted at the end of the tree.

**Not verified:** no real screen reader (VoiceOver/NVDA) was exercised; this is DOM-level ARIA evidence only.
