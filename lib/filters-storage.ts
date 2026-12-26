// Catalog filter persistence (NDA-397). Pure: storage shape + the restore
// rules, unit-tested without a DOM. Storage lives in localStorage (accounts
// are out of scope for this map), key "cards:filters". The facet-key set is
// lib/facet-keys.ts (single catalogue).
//
// The URL is the source of truth for a loaded view; this module only decides
// what a BARE /cards visit should restore, and how named sets are stored.

export const FILTERS_KEY = "cards:filters";

export interface StoredFilters {
  /** Last visit that carried facet keys — restored on a bare /cards. */
  last?: string;
  /** Named sets: opaque query strings (no leading ?). */
  named?: Array<{ name: string; params: string }>;
}

import { FACET_KEYS } from "./facet-keys";

export function hasFacetKeys(search: string): boolean {
  const params = new URLSearchParams(search.replace(/^\?/, ""));
  return FACET_KEYS.some((k) => Boolean(params.get(k)));
}

/** Safe parse: bad JSON or wrong shape → null, never throws. */
export function readFilters(raw: string | null): StoredFilters | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredFilters;
    if (typeof parsed !== "object" || parsed === null) return null;
    return {
      last: typeof parsed.last === "string" ? parsed.last : undefined,
      named: Array.isArray(parsed.named)
        ? parsed.named.filter(
            (n) =>
              typeof n?.name === "string" &&
              typeof n?.params === "string" &&
              n.name.trim().length > 0,
          )
        : undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Restore rule: ONLY a completely bare visit (search === "") re-applies the
 * last facet state. Anything with params — an explicit query from site
 * search, a game switch, or Clear filters (its href keeps game=) — wins.
 * This is the no-loop guarantee: Clear → ?game=… → never re-restores.
 * `last` must still carry facet keys (a stale bare or q-only value is junk).
 */
export function shouldRestore(
  search: string,
  stored: StoredFilters | null,
): string | null {
  if (search !== "" || !stored?.last) return null;
  if (!hasFacetKeys(stored.last)) return null;
  return stored.last;
}

/** Upsert a named set by name (case-sensitive); preserves `last`. */
export function saveNamed(
  stored: StoredFilters | null,
  entry: { name: string; params: string },
): StoredFilters {
  const base = stored ?? {};
  const named = (base.named ?? []).filter((n) => n.name !== entry.name);
  return { ...base, named: [...named, entry] };
}

export function removeNamed(
  stored: StoredFilters | null,
  name: string,
): StoredFilters {
  const base = stored ?? {};
  return { ...base, named: (base.named ?? []).filter((n) => n.name !== name) };
}
