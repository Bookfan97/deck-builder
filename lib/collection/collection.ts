// Collection persistence (NDA-319). Rows arrive from the client already
// parsed, so `validateCollectionRows` is the server-side trust boundary —
// same shape as lib/decks validateDeckInput: unknown in, checked out.
import { asc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { collectionItems } from "@/db/schema";
import type { CollectionRow } from "./csv";

/** One paste must stay a page-sized import, not a bulk load. */
export const MAX_COLLECTION_ROWS = 2000;
/** Distinct cards per page of the collection list. */
export const COLLECTION_PAGE_SIZE = 500;
const MAX_NAME = 200;
const MAX_SET = 10;
const MAX_COLLECTOR = 20;
const MAX_QTY = 999;

export type ValidationResult =
  | { ok: true; data: CollectionRow[] }
  | { ok: false; error: string };
function fail(error: string): ValidationResult {
  return { ok: false, error };
}
/** Server-action trust boundary for imported rows (client parse is a preview only). */
export function validateCollectionRows(input: unknown): ValidationResult {
  if (!Array.isArray(input) || input.length === 0) {
    return fail("Nothing to import.");
  }
  if (input.length > MAX_COLLECTION_ROWS) {
    return fail(`Import up to ${MAX_COLLECTION_ROWS} rows at a time.`);
  }
  const rows: CollectionRow[] = [];
  for (const raw of input) {
    if (typeof raw !== "object" || raw === null) return fail("Invalid collection row.");
    const r = raw as Record<string, unknown>;
    if (typeof r.name !== "string" || !r.name.trim() || r.name.length > MAX_NAME) {
      return fail("Invalid card name.");
    }
    const setCode = typeof r.setCode === "string" ? r.setCode.trim().toLowerCase() : "";
    if (setCode.length > MAX_SET) {
      return fail("Invalid set code.");
    }
    const collectorNumber =
      typeof r.collectorNumber === "string" ? r.collectorNumber.trim() : "";
    if (collectorNumber.length > MAX_COLLECTOR) {
      return fail("Invalid collector number.");
    }
    if (!Number.isInteger(r.quantity) || (r.quantity as number) < 1 || (r.quantity as number) > MAX_QTY) {
      return fail("Quantity must be a whole number between 1 and 999.");
    }
    rows.push({
      name: r.name.trim(),
      setCode,
      collectorNumber,
      quantity: r.quantity as number,
    });
  }
  return { ok: true, data: rows };
}

/** Owner's rows, alphabetical, one page at a time; capped so a huge collection stays renderable. */
export async function listCollection(
  ownerId: string,
  offset = 0,
): Promise<{ rows: CollectionRow[]; total: number }> {
  const db = getDb();
  const [countRow, items] = await Promise.all([
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(collectionItems)
      .where(eq(collectionItems.ownerId, ownerId)),
    db
      .select({
        name: collectionItems.name,
        setCode: collectionItems.setCode,
        collectorNumber: collectionItems.collectorNumber,
        quantity: collectionItems.quantity,
      })
      .from(collectionItems)
      .where(eq(collectionItems.ownerId, ownerId))
      .orderBy(asc(collectionItems.name))
      .limit(COLLECTION_PAGE_SIZE)
      .offset(offset),
  ]);
  return { rows: items, total: countRow?.[0]?.n ?? 0 };
}

/**
 * Upsert every row on (owner, name, set, collector): re-importing the same
 * file replaces quantities with the same values, so import is idempotent.
 */
export async function importCollection(ownerId: string, rows: CollectionRow[]): Promise<number> {
  await getDb()
    .insert(collectionItems)
    .values(
      rows.map((r) => ({
        ownerId,
        name: r.name,
        setCode: r.setCode,
        collectorNumber: r.collectorNumber,
        quantity: r.quantity,
      })),
    )
    .onConflictDoUpdate({
      target: [collectionItems.ownerId, collectionItems.name, collectionItems.setCode, collectionItems.collectorNumber],
      set: { quantity: sql`excluded.quantity`, updatedAt: new Date() },
    });
  return rows.length;
}
