// Pro deck history reads (ADR 0005). Pure access rule plus two queries; the
// billing gate lives in lib/billing/history.ts and is applied by the callers.
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { deckVersions } from "@/db/schema";
import type { StoredCard } from "@/lib/decks";

export interface VersionSummary {
  id: string;
  name: string;
  format: string;
  cardCount: number;
  createdAt: Date;
}

/** Only the signed-in owner. The edit token alone grants nothing here (AC-4). */
export function isDeckOwner(deckOwnerId: string | null, userId: string | null): boolean {
  return Boolean(userId) && deckOwnerId === userId;
}

export async function listVersions(deckId: string): Promise<VersionSummary[]> {
  return getDb()
    .select({
      id: deckVersions.id,
      name: deckVersions.name,
      format: deckVersions.format,
      cardCount: deckVersions.cardCount,
      createdAt: deckVersions.createdAt,
    })
    .from(deckVersions)
    .where(eq(deckVersions.deckId, deckId))
    .orderBy(desc(deckVersions.createdAt), desc(deckVersions.id));
}

export async function getVersion(
  deckId: string,
  versionId: string,
): Promise<{ name: string; format: string; cards: StoredCard[] } | null> {
  const [row] = await getDb()
    .select({ name: deckVersions.name, format: deckVersions.format, cards: deckVersions.cards })
    .from(deckVersions)
    .where(and(eq(deckVersions.deckId, deckId), eq(deckVersions.id, versionId)))
    .limit(1);
  return row ? { ...row, cards: row.cards as StoredCard[] } : null;
}
