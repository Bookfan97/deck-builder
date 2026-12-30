# Research: Design Directions (NDA-458)

**Question:** What design directions could give deck-builder a distinctive look and feel — grounded in reference sites/products (card-game, collection, and data-dense builder UIs), each assessed for fit against the existing Nova-preset shadcn tokens + Geist typography?

**Deliverable:** 2–3 candidate directions for the user to pick from in a later grilling session. Nothing here is a decision.

## Constraints (a direction violating these is disqualified)

1. Achievable within Tailwind 4 + shadcn/ui — colors as CSS variables in `app/globals.css`, no hardcoded hex in components.
2. Preserves WCAG AA contrast and the focus-ring bar: `--ring` stays full-strength ≥ 3:1 (SC 1.4.11), `--control-border` ≥ 3:1, `--success` / `--destructive` stay AA for body text.
3. Works in both light and dark mode (next-themes).
4. Font stays Geist + Geist Mono unless a direction explicitly justifies a swap.

## Current baseline (what "neutral Nova" means today)

From `app/globals.css`: the palette is **achromatic** — every neutral runs at chroma 0 in oklch (`--background: oklch(1 0 0)`, `--foreground: oklch(0.145 0 0)`, `--primary: oklch(0.205 0 0)`, `--muted: oklch(0.97 0 0)`), with hue appearing only in `--destructive` (oklch 0.577 0.245 27.3) and `--success` (oklch 0.527 0.148 150). `--radius: 0.625rem`. Geist / Geist Mono via `next/font`. Result: functional and safe, but indistinguishable from any other shadcn app — the generic-UI problem this research addresses.

**Verification note:** reference availability was checked live (HTTP 200) at time of writing. Scryfall, Limitless, MTG Arena, Godly and Awwwards returned 200 directly; Moxfield, Archidekt, PCPartPicker and Cardmarket sit behind Cloudflare bot protection (403 to scripted requests) but are confirmed live via search indexing of their own domains.

---

## Direction 1 — "The Binder": card-art-forward neutral gallery

**Feel.** The UI recedes so the cards carry all the color: a gallery-grade, near-monochrome chrome where every surface is a slightly warm "card stock" neutral instead of pure gray, card imagery sits in consistent aspect-ratio frames with a subtle hover lift, and the deck builder reads like flipping through a binder page rather than filling in a spreadsheet. Restraint is the aesthetic — hairlines, generous image scale, one or two quiet accents; the visual richness comes from the Scryfall/TCGdex card art already flowing through the product.

**References.**
- **Scryfall** — https://scryfall.com — neutral chrome, dense but calm search results, card art is the only saturated thing on screen; also ships a light/dark toggle, proving the pattern works in both modes.
- **Archidekt** — https://archidekt.com — "a visual Magic deck builder with shared lists": the deck itself is a grid of card images, the UI is scaffolding.
- **Moxfield** — https://www.moxfield.com — widely cited as the cleanest deck builder, builder and deck view on one screen; shows how far neutral chrome + good card layout goes.

**Token mapping.**
- *Changes in `globals.css`:* give the neutral ramp a low chroma (~0.005–0.01) and a warm hue angle (~80–95) so `--background` / `--muted` / `--border` read as paper rather than pure white/gray (e.g. light `--background: oklch(0.99 0.005 90)`, dark surfaces land around `oklch(0.17 0.01 80)` instead of near-black); raise `--card` slightly above `--background` so framed cards separate without shadows. Optionally add card-frame-inspired tints to `--chart-1..5` for the analysis panel.
- *Stays untouched:* `--ring`, `--control-border`, `--success`, `--destructive`, `--radius`, the whole Geist stack, every component in `components/ui/`. This is a variable-value swap only — exactly the migration `context/ui-tokens.md` anticipates ("if a brand direction arrives, swap the variables here and the utilities follow").

**Dark mode.** Dark becomes a warm charcoal binder under a desk lamp, not OLED black; card art pops harder against it. Because both palettes keep the same lightness steps as Nova, the AA story carries over — the only new work is re-running contrast checks on the tinted neutrals (chroma is the risk, lightness is unchanged).

**Risks.** Low chroma tints can silently break `--muted-foreground` / `--border` contrast ratios if pushed too far — needs a contrast pass. Card-image-heavy grids cost mobile bandwidth (lazy-load discipline, already a rule in `ui-rules.md`). Distinctiveness is tasteful but quiet — it may read as "Nova, slightly nicer" rather than a brand.

---

## Direction 2 — "Deck Lab": dense instrument, mono-forward

**Feel.** A spec-sheet aesthetic for the PCPartPicker-for-cards promise: Geist Mono promoted from code-block font to interface font for numbers, labels and section headers — tabular figures in every price, curve and legality readout; uppercase micro-labels; tighter rows; hairline grids that make the analysis panel and deck list feel like instrument readouts. The builder stops looking like a form and starts looking like a bench tool — precision over prettiness, density over whitespace.

**References.**
- **PCPartPicker** — https://pcpartpicker.com — the canonical dense builder: comparison tables, instant compatibility feedback, utilitarian light UI; the product this site is explicitly modeled on. (Note: light-only today — community dark themes exist only as userstyles, so our two-mode requirement is already an upgrade over the reference.)
- **Limitless** — https://limitlesstcg.com — "Pokémon TCG tournament results, decklists, articles": dense data tables for a competitive audience that wants numbers, not decoration.
- **Scryfall search results** — https://scryfall.com — proof that high information density can still feel fast and legible rather than cramped.

**Token mapping.**
- *Changes in `globals.css`:* smallest color delta of the three — optionally tighten `--muted` / `--muted-foreground` separation for row striping, and add a single restrained accent (low-chroma hue on `--primary`, or a new `--chart-*` family) so curve/legality viz isn't pure gray. Tighten `--radius` (e.g. `0.625rem → 0.4–0.5rem`) so controls read as instruments; keep `--ring` / `--control-border` values exactly as-is.
- *Changes elsewhere:* a `font-mono` + `tabular-nums` convention for all numeric cells (utilities already exist — `--font-mono` is mapped in `@theme inline`), compact row density classes. No new dependencies.

**Dark mode.** Achromatic-first design is mode-agnostic by construction: the same density language reads correctly on white and on near-black, and the mono/numeral emphasis doesn't depend on hue. This direction has the strongest dark-mode story because it never leaned on color to create structure.

**Risks.** Can tip into cold and generic — the same failure mode as today, just denser; needs one expressive moment (hero, empty states) to avoid feeling like a settings page. Overusing Geist Mono hurts readability of long card rules text — mono for data, sans for prose, and that split must be enforced. Radius tightening touches the visual weight of *every* shadcn component at once (small diff, wide blast radius).

---

## Direction 3 — "Arena": dark-first, game-client energy

**Feel.** Borrowed from the game clients themselves: deep, slightly tinted surfaces; one saturated accent doing real work (primary CTAs, active deck tab, legality highlights); card thumbnails that get a soft lift/glow when they enter the deck; more expressive display typography on landing/gallery moments while the builder stays disciplined. Light mode is a designed counterpart — bright "tabletop" surfaces with the same accent — not an inverted afterthought. This is the loudest of the three: the site admits it lives next to MTG Arena and Pokémon TCG Live rather than next to Notion.

**References.**
- **Magic: The Gathering Arena** — https://mtgarena.com — the reference for dark chrome + one warm accent + card-as-hero composition in a tool that is also a data screen.
- **Pokémon TCG Live** — https://www.pokemon.com/us/pokemon-tcg-live — same pattern in the Pokémon ecosystem: dark client, bright card frames doing the color work.
- **Moxfield (dark)** — https://www.moxfield.com — shows the dark-first deck-builder version of this direction on the web, i.e. it's viable outside a game client.

**Token mapping.**
- *Changes in `globals.css`:* `--primary` gains chroma in both modes (a deliberate brand hue — this is the biggest single lever, since `--primary` drives buttons, links and curve bars); dark `--background` shifts from achromatic to a deep tinted neutral (e.g. `oklch(0.16 0.02 260)` territory — cool ink, distinct from Direction 1's warm charcoal); possibly one new accent token for "entered the deck" moments, wired through `@theme inline`. `--success` / `--destructive` already carry hue and survive as-is; `--ring` may need re-picking so a colored focus ring still clears 3:1 against the new backgrounds (the ring bar itself — full strength, never `/50` — is preserved either way).
- *Stays:* Geist + Geist Mono (explicit call: the fantasy/game feel comes from card imagery and one accent, not a display font — swapping fonts is not justified), radius scale, all component structure.

**Dark mode.** This is a dark-first direction: `.dark` is where it's designed, light mode gets a "daylight table" treatment. Requires the most careful two-mode work, because a hue that looks great on ink can fail AA on white (and vice versa) — `--primary-foreground` and accent-on-surface pairs each need contrast verification per mode.

**Risks.** Highest migration cost and highest regret risk if the chosen accent ages badly. "Gamer aesthetic" can clash with the data-dense analysis panel — accent discipline has to be a written rule or it spreads. Slightly higher WCAG workload (every hue pair checked in both modes).

---

## Comparison

| | Distinctiveness | Token migration cost | Dark-mode strength | Risk |
|---|---|---|---|---|
| **1 — The Binder** (card-art gallery) | Medium — tasteful, quiet | Low: re-tint neutral values only | Good — warm charcoal, cards pop | May read as "Nova, slightly nicer"; tint contrast needs a pass |
| **2 — Deck Lab** (dense instrument) | Medium-high — strong on the core screen | Low-medium: radius + one accent + mono conventions | Best — achromatic, mode-agnostic | Cold/generic if unadorned; mono must stay off prose |
| **3 — Arena** (dark-first game energy) | Highest — unmistakable | Highest: chromatic `--primary`, tinted dark bg, new accent token | Designed-first in dark; light mode is extra work | Accent aging; AA re-verification in both modes |

**How to use this doc:** grill each direction against the product's personality (tool vs. gallery vs. game-adjacent) in the follow-up session; any of the three can be combined with caveats (e.g. Binder surfaces + Deck Lab density is a coherent hybrid; Arena + Binder tints is not, because both want to own the surface temperature).

## Sources

- Scryfall — https://scryfall.com (verified HTTP 200; meta: "A fast, powerful, comprehensive Magic: The Gathering card search"; ships light/dark toggle)
- Archidekt — https://archidekt.com (verified live; self-described "visual Magic deck builder with shared lists")
- Moxfield — https://www.moxfield.com (verified live; MTG deck builder, builder + deck view on one screen)
- PCPartPicker — https://pcpartpicker.com (verified live; dense PC build/compatibility tables; no official dark mode — community userstyles only)
- Limitless — https://limitlesstcg.com (verified HTTP 200; "Pokémon TCG tournament results, decklists, articles and more")
- Magic: The Gathering Arena — https://mtgarena.com (verified HTTP 200)
- Pokémon TCG Live — https://www.pokemon.com/us/pokemon-tcg-live (product page verified)
- Godly — https://godly.website (verified HTTP 200; design-inspiration showcase for polish references)
- Awwwards — https://www.awwwards.com (verified HTTP 200; showcase)
- Cardmarket — https://www.cardmarket.com (live; Cloudflare-blocked to scripted requests at time of writing)
- Local sources: `context/ui-tokens.md`, `context/ui-rules.md`, `context/project-overview.md`, `app/globals.css`
