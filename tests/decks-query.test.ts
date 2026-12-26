// Query-seam coverage for the site-search name filter (NDA-392): the LIKE
// pattern is the injection surface; the ilike wiring itself is asserted
// through tests/community-page.test.ts (q flows into list + count) and
// listDecksByOwner's call site (code-reviewed; unreachable in E2E without
// Clerk).
import { describe, expect, it } from "vitest";

import { nameLike } from "@/lib/decks";

describe("nameLike (q → ILIKE pattern)", () => {
  it("wraps a plain term in wildcards", () => {
    expect(nameLike("burn")).toBe("%burn%");
  });

  it("escapes LIKE metacharacters so input stays literal", () => {
    expect(nameLike("50%_off")).toBe("%50\\%\\_off%");
    expect(nameLike("back\\slash")).toBe("%back\\\\slash%");
  });

  it("trims are the caller's job — this only escapes", () => {
    expect(nameLike(" a ")).toBe("% a %");
  });
});
