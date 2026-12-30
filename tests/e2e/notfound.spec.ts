import { test, expect } from "@playwright/test";

// app/cards/loading.tsx used to sit above cards/[game]/[id]: the parent
// segment's loading shell streamed HTTP 200 before notFound() resolved, so
// dead card links answered 200 with 404 content (AGENTS.md loading rule,
// ADR 0005 contract). The boundary is gone — these must stay real 404s.

test("a missing card id answers with a real 404", async ({ request }) => {
  const res = await request.get(
    "/cards/mtg/00000000-0000-0000-0000-000000000000",
  );
  expect(res.status()).toBe(404);
});

test("an unknown card game answers with a real 404", async ({ request }) => {
  const res = await request.get("/cards/not-a-game/some-id");
  expect(res.status()).toBe(404);
});
