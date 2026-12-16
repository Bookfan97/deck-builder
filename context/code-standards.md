# Code Standards

Implementation rules and conventions. Follow these in every session without exception.

---

## Language

- **TypeScript:** strict mode
- **Formatting:** Prettier + ESLint (Next.js defaults)

---

## File Conventions

- Routes live in `app/`, shared components in `components/`, business logic in `lib/`
- One feature per folder; co-locate a component's tests with the component or in `tests/`
- File names: kebab-case for files, PascalCase for components
- Conventional commits for all git messages (`feat:`, `fix:`, `chore:`, …)

---

## Component Rules

- Functional components with hooks only
- Styling via Tailwind utility classes; semantic color tokens only (never raw hex)
- Check `ui-registry.md` before creating a new component — reuse first
- shadcn/ui primitives are the base; extend rather than fork

---

## Error Handling

- API failures to external card services must degrade gracefully (cached data or a friendly empty state), never a blank screen
- Validation errors surface inline on the deck, not as toasts only
- Never swallow errors silently — log with context

---

## Testing

- **Unit (Vitest):** all logic in `lib/` — especially deck validation engines and combo detection; these are the correctness core of the product
- **E2E (Playwright):** one happy-path deck build per game (search → add → validate → save)
- Skip UI-only snapshot tests
