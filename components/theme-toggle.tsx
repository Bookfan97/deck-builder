"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

// Client-only gate: server snapshot is false, client snapshot is true
const mounted = () => true;
const notMounted = () => false;
const subscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isMounted = useSyncExternalStore(subscribe, mounted, notMounted);

  if (!isMounted) return null;

  return (
    <button
      type="button"
      aria-label="Toggle theme"
      className="rounded-md border px-2 py-1 text-sm"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      {resolvedTheme === "dark" ? "Light" : "Dark"}
    </button>
  );
}
