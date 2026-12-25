// Field-level diff between two saved deck versions (NDA-361). Pure: two
// snapshots in, structured changes out — no db, no billing; callers gate.
// Snapshots are the full JSON ADR 0005 already stores, so the diff is computed
// at read time and nothing new is persisted.
import type { StoredCard } from "@/lib/decks";

export interface VersionSnapshot {
  name: string;
  format: string;
  cards: StoredCard[];
}

export interface CardChange {
  id: string;
  name: string;
  kind: "added" | "removed" | "changed";
  /** 0 when added */
  fromCount: number;
  /** 0 when removed */
  toCount: number;
}

export interface VersionDiff {
  name: { from: string; to: string } | null;
  format: { from: string; to: string } | null;
  changes: CardChange[];
  unchanged: number;
}

// Sum counts per card id so a snapshot with repeated ids still diffs sanely.
function tally(cards: StoredCard[]): Map<string, { name: string; count: number }> {
  const map = new Map<string, { name: string; count: number }>();
  for (const c of cards) {
    const row = map.get(c.id);
    if (row) row.count += c.count;
    else map.set(c.id, { name: c.name, count: c.count });
  }
  return map;
}

/** What changed going from `from` to `to`: adds, removals, quantity changes. */
export function diffVersions(from: VersionSnapshot, to: VersionSnapshot): VersionDiff {
  const a = tally(from.cards);
  const b = tally(to.cards);
  const changes: CardChange[] = [];
  let unchanged = 0;
  for (const [id, f] of a) {
    const t = b.get(id);
    if (!t) changes.push({ id, name: f.name, kind: "removed", fromCount: f.count, toCount: 0 });
    else if (t.count !== f.count)
      changes.push({ id, name: f.name, kind: "changed", fromCount: f.count, toCount: t.count });
    else unchanged++;
  }
  for (const [id, t] of b) {
    if (!a.has(id)) changes.push({ id, name: t.name, kind: "added", fromCount: 0, toCount: t.count });
  }
  changes.sort((x, y) => x.name.localeCompare(y.name) || x.id.localeCompare(y.id));
  return {
    name: from.name === to.name ? null : { from: from.name, to: to.name },
    format: from.format === to.format ? null : { from: from.format, to: to.format },
    changes,
    unchanged,
  };
}
