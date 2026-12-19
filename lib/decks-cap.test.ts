import { PgDialect } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import { claimWithinCap, insertWithinCapSql, ownerLockSql } from "./decks";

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

describe("per-owner lock + guarded insert", () => {
  const d = new PgDialect();
  it("locks on a hash of the owner id inside the transaction", () => {
    const q = d.sqlToQuery(ownerLockSql("user_1"));
    expect(q.sql).toBe("select pg_advisory_xact_lock(hashtext($1))");
    expect(q.params).toEqual(["user_1"]);
  });
  it("inserts only while the owner's count is below the cap", () => {
    const q = d.sqlToQuery(
      insertWithinCapSql(
        { name: "Deck", game: "mtg", format: "standard", cards: [{ id: "c", name: "N", count: 4 }] },
        4,
        "user_1",
        5,
      ),
    );
    expect(q.sql).toContain("where (select count(*) from decks where owner_id = $7) < $8");
    expect(q.sql).toContain("$4::jsonb");
    expect(q.sql).toContain('returning id, edit_token as "editToken"');
    expect(q.params).toEqual(["Deck", "mtg", "standard", JSON.stringify([{ id: "c", name: "N", count: 4 }]), 4, "user_1", "user_1", 5]);
  });
});
