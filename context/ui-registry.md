# UI Registry

Living document. Updated after every component is built. Read before building any new component — match existing patterns before inventing new ones.

---

## How to Use

1. Check if a similar component already exists here
2. If yes — match its exact classes
3. If no — build it, then add it here

---

## Components

### Card result tile (inline in `app/cards/page.tsx`)

- Link-wrapped tile: `rounded-lg border p-2 hover:bg-muted`
- Image box: `relative aspect-[5/7] w-full overflow-hidden rounded` + `next/image` `fill` + `object-contain`
- Name: `mt-2 truncate text-sm font-medium`; subtitle: `truncate text-xs text-muted-foreground`
- Reuse these exact classes for any card grid (deck builder search results too)

### Search form (inline in `app/cards/page.tsx`)

- Plain HTML `<form method="get">` — no client JS required
- Input: `flex-1 min-w-48 rounded-md border px-3 py-2 text-sm`
- Select/button: `rounded-md border px-2 py-2 text-sm` / `rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground`
