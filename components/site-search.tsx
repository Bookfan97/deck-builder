"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

// Site-wide scoped search with the "/" hotkey (NDA-392, Limitless pattern).
// Scopes route to each surface's own server-side name/q filtering.
const SCOPES = [
  {
    v: "cards",
    l: "Cards",
    href: (q: string) => `/cards?q=${encodeURIComponent(q)}`,
  },
  {
    v: "decks",
    l: "Decks",
    href: (q: string) => `/decks?q=${encodeURIComponent(q)}`,
  },
  {
    v: "community",
    l: "Community",
    href: (q: string) => `/decks/community?q=${encodeURIComponent(q)}`,
  },
] as const;

type Scope = (typeof SCOPES)[number]["v"];

export function SiteSearch() {
  const router = useRouter();
  const [scope, setScope] = useState<Scope>("cards");
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT" ||
          t.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    const target = SCOPES.find((s) => s.v === scope);
    if (target) router.push(target.href(term));
  }

  return (
    <form
      role="search"
      onSubmit={submit}
      className="flex min-w-48 flex-1 items-center gap-1 lg:flex-none"
    >
      <select
        id="site-search-scope"
        aria-label="Search scope"
        value={scope}
        onChange={(e) => setScope(e.target.value as Scope)}
        className="h-9 w-24 shrink-0 rounded-md border px-1.5 text-sm lg:w-auto"
      >
        {SCOPES.map((s) => (
          <option key={s.v} value={s.v}>
            {s.l}
          </option>
        ))}
      </select>
      <input
        id="site-search-input"
        ref={inputRef}
        type="search"
        required
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search…"
        aria-label="Site search"
        className="h-9 w-full min-w-0 rounded-md border px-2 text-base sm:text-sm lg:w-40"
      />
      {/* sr-only + reveal-on-focus (skip-link pattern): a focusable control
          must become visible when it takes focus (WCAG 2.4.7). Empty submit
          is caught by the input's `required` (native validation bubble). */}
      <button
        type="submit"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Search
      </button>
    </form>
  );
}
