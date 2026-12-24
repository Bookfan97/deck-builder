import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

// Strategy §4: import/export is portability hygiene and must never be
// paywalled. Static guard — the pure modules and the import UI carry no
// billing code, so a future entitlement check fails here.
const ROOTS = ["lib/import", "lib/export"];
const FILES = ["components/import-dialog.tsx"];
const BILLING = /isPro|getEntitlement|deckCapFor|isAtDeckCap|CAP_MESSAGE|from ["']@\/lib\/billing|billing\//;

function sourceFiles(rel: string): string[] {
  const abs = path.join(process.cwd(), rel);
  if (statSync(abs).isFile()) return [abs];
  return readdirSync(abs)
    .map((f) => path.join(abs, f))
    .filter((f) => statSync(f).isFile() && f.endsWith(".ts") && !f.endsWith(".test.ts"));
}

describe("import/export never gated (strategy §4)", () => {
  it("contains no entitlement or cap references anywhere in the portability paths", () => {
    const files = [...ROOTS.flatMap(sourceFiles), ...FILES.map((f) => path.join(process.cwd(), f))];
    expect(files.length).toBeGreaterThan(5);
    const offenders = files.filter((f) => BILLING.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });
});
