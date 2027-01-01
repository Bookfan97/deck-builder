# UI Tokens

Design tokens for **deck-builder**. Use these values throughout the codebase — never hardcode colors or raw Tailwind classes in components.

---

## Design Token Source

shadcn/ui **Nova preset**, re-tinted warm ("card stock", `docs/specs/ui-look-and-feel.md`) — tokens live as CSS variables in `app/globals.css` (`:root` for light, `.dark` for dark) and are mapped to Tailwind utilities via `@theme inline`. No Figma; if a brand direction arrives, swap the variables here and the utilities follow.

---

## Colors

Semantic roles and their current values (oklch, from `globals.css` — edit there, not here):

| Token | Utility | Light | Role |
|---|---|---|---|
| `--background` | `bg-background` | `oklch(0.99 0.005 90)` | page background |
| `--foreground` | `text-foreground` | `oklch(0.145 0.01 90)` | main body text |
| `--primary` | `bg-primary` / `text-primary` | `oklch(0.205 0 0)` | primary buttons, links, curve bars |
| `--primary-foreground` | `text-primary-foreground` | `oklch(0.985 0 0)` | text on primary |
| `--muted` | `bg-muted` | `oklch(0.97 0.008 90)` | secondary surfaces, hover states, bar tracks |
| `--muted-foreground` | `text-muted-foreground` | `oklch(0.556 0.01 90)` | secondary text, labels |
| `--destructive` | `text-destructive` | `oklch(0.577 0.245 27.325)` | validation errors, illegal-deck indicators |
| `--success` | `text-success` | `oklch(0.527 0.148 150)` (green-700) | legal-deck state, claim success — AA body-text contrast |
| `--border` | `border` | `oklch(0.922 0.008 90)` | hairlines, card outlines |
| `--control-border` | element rule (`input, select, textarea, button`) | `oklch(0.65 0 0)` light / `oklch(0.55 0 0)` dark | interactive control boundaries at ≥3:1 (SC 1.4.11); decorative dividers keep `--border` |
| `--ring` | `outline` / focus ring | `oklch(0.55 0 0)` light / `oklch(0.556 0 0)` dark | focus indicator at full strength, ≥3:1 (SC 1.4.11) — never applied with `/50` alpha |

Dark mode flips `--background`/`--foreground`/`--primary` and lightens `--success` (`oklch(0.72 0.14 149.21)`) — see `.dark` in `globals.css`.

---

## Typography

- Split: **Geist Mono** for nav links, buttons, labels, numerals and section headers; **Geist sans** for prose and card text.
- `--chart-1..5` are card-frame tints (white, blue, black, red, green), ≥3:1 on background and card.

- Font: **Geist** + **Geist Mono** via `next/font/google` (variables `--font-geist-sans`, `--font-geist-mono` applied on `<html>`)
- Scale: Tailwind defaults (14/16/18/20/24…)
- Inputs: `text-base sm:text-sm` — never smaller than 16px on mobile (iOS focus-zoom)

---

## Spacing & Radius

Tailwind defaults; shadcn `--radius: 0.5rem` scale (`rounded-md` is the workhorse).
