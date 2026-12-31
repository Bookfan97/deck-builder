"use client";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FILTERS_KEY,
  hasFacetKeys,
  readFilters,
  removeNamed,
  saveNamed,
  shouldRestore,
} from "@/lib/filters-storage";

/**
 * Catalog filter persistence (NDA-397): auto-restores the last facet state
 * on a BARE /cards visit, and manages named filter sets in localStorage.
 * Reads storage only after the ThemeToggle-style mounted gate (no hydration
 * mismatch); state resets happen in event handlers, never in effects.
 */
export function FilterPersistence() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const qs = searchParams.toString();

  const [name, setName] = useState("");
  const [selected, setSelected] = useState("");
  // Rev counter: storage writes from event handlers re-render through this.
  const [rev, setRev] = useState(0);
  // Hydration gate (ThemeToggle's pattern): server snapshot false, client
  // true — no setState-in-effect (repo rule), no hydration mismatch.
  const subscribe = () => () => {};
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  // Restore: only a completely bare visit (see shouldRestore's no-loop rule).
  useEffect(() => {
    if (!mounted) return;
    const target = shouldRestore(
      qs,
      readFilters(localStorage.getItem(FILTERS_KEY)),
    );
    if (target) router.replace(`${pathname}?${target}`);
  }, [mounted, qs, pathname, router]);

  // Persist: any view carrying facet keys becomes the next bare-visit restore.
  useEffect(() => {
    if (!mounted || !hasFacetKeys(qs)) return;
    const stored = readFilters(localStorage.getItem(FILTERS_KEY)) ?? {};
    localStorage.setItem(FILTERS_KEY, JSON.stringify({ ...stored, last: qs }));
  }, [mounted, qs]);

  if (!mounted) return null;
  const stored = readFilters(localStorage.getItem(FILTERS_KEY));
  const named = stored?.named ?? [];
  const canSave = hasFacetKeys(qs);

  function commit(next: ReturnType<typeof saveNamed>) {
    localStorage.setItem(FILTERS_KEY, JSON.stringify(next));
    setRev((r) => r + 1);
  }

  function save() {
    const trimmed = name.trim();
    if (!trimmed || !hasFacetKeys(qs)) return;
    commit(
      saveNamed(readFilters(localStorage.getItem(FILTERS_KEY)), {
        name: trimmed,
        params: qs,
      }),
    );
    setName("");
    setSelected(trimmed);
  }

  function apply() {
    const entry = named.find((n) => n.name === selected);
    if (entry) router.push(`${pathname}?${entry.params}`);
  }

  function remove() {
    if (!selected) return;
    commit(
      removeNamed(readFilters(localStorage.getItem(FILTERS_KEY)), selected),
    );
    setSelected("");
  }

  void rev; // read so linters see the re-render token

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
      {canSave && (
        <>
          <label htmlFor="save-filter-name" className="sr-only">
            Filter set name
          </label>
          <input
            id="save-filter-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name this filter set…"
            className="w-48 rounded-md border px-2 py-1 text-base sm:text-sm"
          />
          <button
            type="button"
            onClick={save}
            className={buttonVariants({ variant: "outline" })}
          >
            Save filters
          </button>
        </>
      )}
      {named.length > 0 && (
        <>
          <label htmlFor="saved-filter-sets" className="sr-only">
            Saved filter sets
          </label>
          <select
            id="saved-filter-sets"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="rounded-md border px-2 py-1 text-base sm:text-sm"
          >
            <option value="">Saved filter sets…</option>
            {named.map((n) => (
              <option key={n.name} value={n.name}>
                {n.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={apply}
            disabled={!selected}
            className={buttonVariants({ variant: "outline" })}
          >
            Apply
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={!selected}
            className={cn(buttonVariants({ variant: "outline" }), "text-destructive hover:text-destructive")}
          >
            Remove
          </button>
        </>
      )}
    </div>
  );
}
