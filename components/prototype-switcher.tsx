"use client";

// PROTOTYPE ONLY (NDA-325) — variant switcher for throwaway UI prototypes.
// Delete along with its prototype route; never ships (gated below).
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

type Variant = { key: string; name: string };

export function PrototypeSwitcher({
  variants,
  current,
}: {
  variants: Variant[];
  current: string;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const go = (dir: 1 | -1) => {
    const i = variants.findIndex((v) => v.key === current);
    const next = variants[(i + dir + variants.length) % variants.length];
    router.replace(`${pathname}?variant=${next.key}`, { scroll: false });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)
        return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  if (process.env.NODE_ENV === "production") return null;

  const i = variants.findIndex((v) => v.key === current);
  const cur = variants[i] ?? variants[0];

  return (
    <div
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border bg-muted px-3 py-1.5 shadow-md"
      role="group"
      aria-label="Prototype variant switcher"
    >
      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Previous variant"
        className="rounded-full border px-2.5 py-0.5 hover:bg-background"
      >
        ←
      </button>
      <span className="min-w-40 text-center text-sm" aria-live="polite">
        {cur.key} ({cur.name})
      </span>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Next variant"
        className="rounded-full border px-2.5 py-0.5 hover:bg-background"
      >
        →
      </button>
    </div>
  );
}
