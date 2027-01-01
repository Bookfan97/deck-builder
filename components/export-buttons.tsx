"use client";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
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
        className={buttonVariants({ variant: "outline" })}
      >
        {copied === "text" ? "Copied!" : `Copy ${textLabel}`}
      </button>
      <button
        type="button"
        onClick={() => copy("json", json)}
        className={buttonVariants({ variant: "outline" })}
      >
        {copied === "json" ? "Copied!" : "Copy JSON"}
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className={cn(buttonVariants({ variant: "outline" }), "print:hidden")}
      >
        Print
      </button>
    </div>
  );
}
