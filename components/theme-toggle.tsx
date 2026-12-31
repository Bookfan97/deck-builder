"use client";

import { buttonVariants } from "@/components/ui/button";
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
      // Visible text stays in the accessible name (SC 2.5.3 Label in Name);
      // the suffix is the same action label the button shows. The "Toggle
      // theme" prefix keeps the name stable for callers targeting it.
      aria-label={`Toggle theme: ${resolvedTheme === "dark" ? "Light" : "Dark"}`}
      className={buttonVariants({ variant: "outline", size: "lg" })}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      {resolvedTheme === "dark" ? "Light" : "Dark"}
    </button>
  );
}
