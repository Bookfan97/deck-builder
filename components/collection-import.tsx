"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { parseCollectionCsv, type CollectionParseResult } from "@/lib/collection/csv";
import { importCollectionAction, type ImportCollectionResult } from "@/app/collection/actions";

/**
 * Paste → live parse (Moxfield/Archidekt/MTGGoldfish/Deckbox dialects) →
 * review → commit. Unmatched lines are always shown before the import runs —
 * never a silent partial import (same rule as components/import-dialog.tsx).
 */
export function CollectionImport() {
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<CollectionParseResult | null>(null);
  const [result, setResult] = useState<ImportCollectionResult | null>(null);
  const [pending, startTransition] = useTransition();

  function onChange(value: string) {
    setText(value);
    setResult(null);
    setPreview(value.trim() ? parseCollectionCsv(value) : null);
  }
  function commit(rows: CollectionParseResult["rows"]) {
    startTransition(async () => {
      const res = await importCollectionAction(rows);
      setResult(res);
      if ("ok" in res) {
        setText("");
        setPreview(null);
      }
    });
  }

  return (
    <div className="rounded-md border p-3">
      <label
        htmlFor="collection-csv"
        className="mb-1 block text-xs font-medium text-muted-foreground"
      >
        Import a collection CSV (Moxfield, Archidekt, Deckbox, MTGGoldfish…)
      </label>
      <textarea
        id="collection-csv"
        value={text}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        placeholder={"Count,Name,Edition,Collector Number\n4,Lightning Bolt,lea,161"}
        className="w-full rounded-md border px-3 py-1.5 font-mono text-base sm:text-sm"
      />
      {preview?.error && (
        <p className="mt-2 text-sm text-destructive" role="alert">
          {preview.error}
        </p>
      )}
      {preview && preview.rows.length > 0 && (
        <div className="mt-3 space-y-2">
          <p className="text-sm" role="status">
            {preview.rows.length} card {preview.rows.length === 1 ? "entry" : "entries"} ready to
            import.
          </p>
          {preview.unmatched.length > 0 && (
            <ul className="max-h-40 space-y-1 overflow-y-auto text-sm text-destructive">
              {preview.unmatched.map((u) => (
                <li key={`${u.line}-${u.text}`}>
                  Line {u.line}: {u.reason} ({u.text})
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => commit(preview.rows)}
            disabled={pending}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {pending ? "Importing…" : `Import ${preview.rows.length} card entries`}
          </button>
        </div>
      )}
      {result && "ok" in result && (
        <p className="mt-3 text-sm text-success" role="status">
          Imported {result.imported} card {result.imported === 1 ? "entry" : "entries"} ✓
        </p>
      )}
      {result && "error" in result && (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {result.error}
          {result.upgrade && (
            <>
              {" "}
              <Link href="/pro" className="underline underline-offset-4">
                See Pro
              </Link>
            </>
          )}
        </p>
      )}
    </div>
  );
}
