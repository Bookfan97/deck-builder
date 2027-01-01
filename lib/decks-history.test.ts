import { PgDialect } from "drizzle-orm/pg-core";
import { afterEach, describe, expect, it, vi } from "vitest";

// ADR 0005: updateDeck snapshots the replaced contents inside one batch for
// Pro owners, and keeps the old single-update path for everyone else.
const batch = vi.fn();
const updateResult = vi.fn();
const execute = vi.fn((q: unknown) => ({ kind: "exec", q }));
const selectRow = vi.fn();
const sets: Record<string, unknown>[] = [];

function updateChain() {
  const chain: Record<string, unknown> = {};
  chain.set = (v: Record<string, unknown>) => {
    sets.push(v);
    return chain;
  };
  chain.where = () => chain;
  chain.returning = () => chain;
  chain.then = (res: (v: unknown) => unknown) => res(updateResult());
  return chain;
}
vi.mock("@/db", () => ({
  getDb: () => ({
    select: () => ({ from: () => ({ where: () => ({ limit: () => selectRow() }) }) }),
    update: () => updateChain(),
    execute: (q: unknown) => execute(q),
    batch: (qs: unknown[]) => batch(qs),
  }),
}));

import { HISTORY_KEEP, pruneVersionsSql, recordVersionSql, updateDeck } from "./decks";

const input = {
  name: "Mono Red",
  game: "mtg" as const,
  format: "standard",
  cards: [{ id: "c1", name: "Lightning Strike", count: 4 }],
};
const ID = "11111111-1111-1111-1111-111111111111";
const TOKEN = "22222222-2222-2222-2222-222222222222";
afterEach(() => {
  vi.clearAllMocks();
  sets.length = 0;
});

describe("version SQL", () => {
  const d = new PgDialect();
  it("snapshots only an owned deck, matched by id and edit token", () => {
    const q = d.sqlToQuery(recordVersionSql(ID, TOKEN));
    expect(q.sql).toContain("insert into deck_versions (deck_id, owner_id, name, format, cards, card_count)");
    expect(q.sql).toContain("where id = $1 and edit_token = $2 and owner_id is not null");
    expect(q.params).toEqual([ID, TOKEN]);
  });
  it("prunes to the newest N versions of one deck", () => {
    const q = d.sqlToQuery(pruneVersionsSql(ID, HISTORY_KEEP));
    expect(HISTORY_KEEP).toBe(30);
    expect(q.sql).toContain("delete from deck_versions where deck_id = $1");
    expect(q.sql).toContain("order by created_at desc, id desc limit $3");
    expect(q.params).toEqual([ID, ID, 30]);
  });
});

describe("updateDeck history (AC-1, AC-5)", () => {
  it("records in one batch (lock, snapshot, update, prune) when the owner qualifies", async () => {
    selectRow.mockResolvedValue([{ publishedAt: null, ownerId: "u1" }]);
    batch.mockResolvedValue([[], [], [{ id: ID }], []]);
    const gate = vi.fn(async () => true);
    expect(await updateDeck(ID, TOKEN, input, "u1", gate)).toEqual({ ok: true });
    expect(gate).toHaveBeenCalledWith("u1");
    expect(batch).toHaveBeenCalledTimes(1);
    expect(batch.mock.calls[0][0]).toHaveLength(4);
  });

  it("an edit link that matches nothing reports the invalid link and records nothing useful", async () => {
    selectRow.mockResolvedValue([{ publishedAt: null, ownerId: "u1" }]);
    batch.mockResolvedValue([[], [], [], []]);
    expect(await updateDeck(ID, TOKEN, input, "u1", async () => true)).toEqual({
      error: "Edit link is invalid or the deck was removed.",
    });
  });

  it("free / billing-off owners take the plain single update", async () => {
    selectRow.mockResolvedValue([{ publishedAt: null, ownerId: "u1" }]);
    updateResult.mockReturnValue([{ id: ID }]);
    expect(await updateDeck(ID, TOKEN, input, "u1", async () => false)).toEqual({ ok: true });
    expect(batch).not.toHaveBeenCalled();
  });

  it("unclaimed decks never ask the gate and never record", async () => {
    selectRow.mockResolvedValue([{ publishedAt: null, ownerId: null }]);
    updateResult.mockReturnValue([{ id: ID }]);
    const gate = vi.fn(async () => true);
    expect(await updateDeck(ID, TOKEN, input, "u1", gate)).toEqual({ ok: true });
    expect(gate).not.toHaveBeenCalled();
    expect(batch).not.toHaveBeenCalled();
  });

  it("a throwing gate fails closed: the edit still saves, no history", async () => {
    selectRow.mockResolvedValue([{ publishedAt: null, ownerId: "u1" }]);
    updateResult.mockReturnValue([{ id: ID }]);
    const gate = vi.fn(async () => {
      throw new Error("db down");
    });
    expect(await updateDeck(ID, TOKEN, input, "u1", gate)).toEqual({ ok: true });
    expect(batch).not.toHaveBeenCalled();
  });

  it("a published deck restored to contents that break the publish rule is unpublished (AC-3)", async () => {
    selectRow.mockResolvedValue([{ publishedAt: new Date("2026-01-01T00:00:00Z"), ownerId: "u1" }]);
    batch.mockResolvedValue([[], [], [{ id: ID }], []]);
    // 5 copies breaks MTG's four-of rule → ADR 0002 unpublishes; the version
    // is still recorded first, so the restore stays undoable.
    const bad = { ...input, cards: [{ id: "c1", name: "Lightning Strike", count: 5 }] };
    expect(await updateDeck(ID, TOKEN, bad, "u1", async () => true)).toEqual({ ok: true });
    expect(batch).toHaveBeenCalledTimes(1);
    expect(sets).toHaveLength(1);
    expect(sets[0].publishedAt).toBeNull();
  });

  it("no gate passed (existing callers) behaves exactly as before", async () => {
    selectRow.mockResolvedValue([{ publishedAt: null, ownerId: "u1" }]);
    updateResult.mockReturnValue([{ id: ID }]);
    expect(await updateDeck(ID, TOKEN, input, "u1")).toEqual({ ok: true });
    expect(batch).not.toHaveBeenCalled();
  });
});

describe("updateDeck on a published deck (ADR 0002 AC-6)", () => {
  const published = new Date("2026-01-01T00:00:00Z");
  const publishedAfter = async (ownerId: string | null, editorId: string | null) => {
    selectRow.mockResolvedValue([{ publishedAt: published, ownerId }]);
    updateResult.mockReturnValue([{ id: ID }]);
    await updateDeck(ID, TOKEN, legal, editorId);
    return sets[0].publishedAt;
  };
  // 60 basic lands pass Standard validation, so only the editor decides.
  const legal = { ...input, cards: [{ id: "m", name: "Mountain", count: 60, basicLand: true }] };

  it("stays published when the signed-in owner edits", async () => {
    expect(await publishedAfter("u1", "u1")).toBe(published);
  });

  it("is unpublished when another account edits through the link", async () => {
    expect(await publishedAfter("u1", "u2")).toBeNull();
  });

  it("is unpublished when a signed-out visitor edits through the link", async () => {
    expect(await publishedAfter("u1", null)).toBeNull();
  });

  it("stays published for a deck with no owner, which shows no author", async () => {
    expect(await publishedAfter(null, null)).toBe(published);
  });
});
