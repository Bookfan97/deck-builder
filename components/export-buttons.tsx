"use client";

import { useEffect, useRef, useState } from "react";

export function ExportButtons({
  text,
  textLabel,
  json,
}: {
  text: string;
  textLabel: string;
  json: string;
}) {
  const [copied, setCopied] = useState<"text" | "json" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  async function copy(kind: "text" | "json", value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(null), 2000);
    } catch {
      // Clipboard unavailable (permissions/insecure context) — stay silent;
      // the deck list is visible on the page for manual selection.
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => copy("text", text)}
        className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
      >
        {copied === "text" ? "Copied!" : `Copy ${textLabel}`}
      </button>
      <button
        type="button"
        onClick={() => copy("json", json)}
        className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
      >
        {copied === "json" ? "Copied!" : "Copy JSON"}
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted print:hidden"
      >
        Print
      </button>
    </div>
  );
}
