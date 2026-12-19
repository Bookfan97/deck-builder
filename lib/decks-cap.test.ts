import { PgDialect } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import { claimWithinCap } from "./decks";

// The claim cap lives inside the UPDATE's WHERE so parallel claims can't both
// slip under it. No DB here, so assert the SQL drizzle will actually send.
describe("claimWithinCap", () => {
  it("renders an owner-or-under-the-cap predicate with bound params", () => {
    const q = new PgDialect().sqlToQuery(claimWithinCap("user_1", 5)!);
    expect(q.sql).toBe(
      '("decks"."owner_id" = $1 or (select count(*) from "decks" d where d.owner_id = $2) < $3)',
    );
    expect(q.params).toEqual(["user_1", "user_1", 5]);
  });
});
