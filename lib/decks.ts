import { and, count, desc, eq, ilike, isNull, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { fixTcgdexImage } from "@/lib/tcgdex-image";
import { decks } from "@/db/schema";
import { validateDeck } from "@/lib/validation";
import { staysPublished } from "@/lib/publish";
import { safeCardImage } from "@/lib/card-image-url";

export interface StoredCard {
  id: string;
  name: string;
  count: number;
  subtitle?: string;
  image?: string;
  cmc?: number;
  basicLand?: boolean;
  standardLegal?: boolean;
  basicEnergy?: boolean;
  /** Printing: set code + collector number, preserved for export round-trips */
  set?: string;
  collectorNumber?: string;
  foil?: boolean;
  /** MTG: full Scryfall legalities map (per-format validation source) */
  legalities?: Record<string, string>;
  /** MTG: oracle text — persisted so synergy suggestions survive a save */
  oracleText?: string;
  /** Pokémon: regulation mark letter (H/I/J = current Standard window) */
  regulationMark?: string;
}

export interface SaveDeckInput {
  name: string;
  game: "mtg" | "pokemon";
  /** MTG: standard (default) | pioneer | modern; Pokémon is always standard */
  format?: string;
  cards: StoredCard[];
}

export type ValidationResult =
  | { ok: true; data: SaveDeckInput }
  | { ok: false; error: string };

const MAX_ENTRIES = 200;
const MAX_COUNT = 999;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// A disallowed image is dropped, not rejected: older rows can hold one, and
// their owners must still be able to re-save and restore them.
function withSafeImages(cards: StoredCard[]): StoredCard[] {
  return cards.map((card) =>
    card.image === undefined
      ? card
      : { ...card, image: safeCardImage(card.image) },
  );
}

function fail(error: string): ValidationResult {
  return { ok: false, error };
}

// Server-action trust boundary: every field from the client is checked here.
export function validateDeckInput(input: unknown): ValidationResult {
  if (typeof input !== "object" || input === null) {
    return fail("Invalid deck payload.");
  }
  const { name, game, cards } = input as Record<string, unknown>;

  if (typeof name !== "string" || !name.trim() || name.length > 100) {
    return fail("Deck name must be 1–100 characters.");
  }
  if (game !== "mtg" && game !== "pokemon") {
    return fail("Unknown game.");
  }
  const { format } = input as Record<string, unknown>;
  if (
    format !== undefined &&
    (typeof format !== "string" ||
      (game === "pokemon"
        ? format !== "standard"
        : !["standard", "pioneer", "modern"].includes(format)))
  ) {
    return fail("Unknown format.");
  }
  if (!Array.isArray(cards) || cards.length === 0 || cards.length > MAX_ENTRIES) {
    return fail(`Deck must contain 1–${MAX_ENTRIES} distinct cards.`);
  }

  for (const raw of cards) {
    if (typeof raw !== "object" || raw === null) {
      return fail("Invalid card entry.");
    }
    const c = raw as Record<string, unknown>;
    if (typeof c.id !== "string" || c.id.length === 0 || c.id.length > 200) {
      return fail("Invalid card id.");
    }
    if (typeof c.name !== "string" || c.name.length === 0 || c.name.length > 200) {
      return fail("Invalid card name.");
    }
    if (!Number.isInteger(c.count) || (c.count as number) < 1 || (c.count as number) > MAX_COUNT) {
      return fail("Card count must be a whole number between 1 and 999.");
    }
    if (c.subtitle !== undefined && (typeof c.subtitle !== "string" || c.subtitle.length > 500)) {
      return fail("Invalid card subtitle.");
    }
    if (c.image !== undefined && (typeof c.image !== "string" || c.image.length > 2000)) {
      return fail("Invalid card image.");
    }
    if (c.cmc !== undefined && (typeof c.cmc !== "number" || c.cmc < 0 || c.cmc > 100)) {
      return fail("Invalid mana cost.");
    }
    if (c.set !== undefined && (typeof c.set !== "string" || c.set.length > 10)) {
      return fail("Invalid set code.");
    }
    if (
      c.collectorNumber !== undefined &&
      (typeof c.collectorNumber !== "string" || c.collectorNumber.length > 20)
    ) {
      return fail("Invalid collector number.");
    }
    if (c.foil !== undefined && typeof c.foil !== "boolean") {
      return fail("Invalid foil flag.");
    }
    if (
      c.regulationMark !== undefined &&
      (typeof c.regulationMark !== "string" || c.regulationMark.length > 5)
    ) {
      return fail("Invalid regulation mark.");
    }
    for (const flag of ["basicLand", "standardLegal", "basicEnergy"] as const) {
      if (c[flag] !== undefined && typeof c[flag] !== "boolean") {
        return fail("Invalid card flag.");
      }
    }
  }

  return {
    ok: true,
    data: {
      name: name.trim(),
      game,
      format: typeof format === "string" ? format : "standard",
      cards: withSafeImages(cards as StoredCard[]),
    },
  };
}

export async function saveDeck(
  input: SaveDeckInput,
  ownerId?: string | null,
): Promise<{
  id: string;
  editToken: string;
}> {
  const cardCount = input.cards.reduce((sum, c) => sum + c.count, 0);
  const [row] = await getDb()
    .insert(decks)
    .values({
      name: input.name,
      game: input.game,
      format: input.format ?? "standard",
      cards: input.cards,
      cardCount,
      ownerId: ownerId ?? null,
    })
    .returning({ id: decks.id, editToken: decks.editToken });
  return { id: row.id, editToken: row.editToken };
}

// Attach a deck to the signed-in account. Only unclaimed decks (or decks
// already yours) can be claimed — the edit token still gates the operation.
// Per-owner serialization for cap checks. neon-http has no interactive
// transactions, but `db.batch` runs its statements in ONE transaction, and a
// transaction-scoped advisory lock taken first makes concurrent writers for the
// same owner queue up. Under READ COMMITTED each later statement takes a fresh
// snapshot, so after the lock it sees the previous holder's committed row —
// that is what makes the count below race-free (a bare subquery is not).
export function ownerLockSql(ownerId: string) {
  return sql`select pg_advisory_xact_lock(hashtext(${ownerId}))`;
}

// Insert only while the owner has fewer than `max` decks; zero rows back = at cap.
export function insertWithinCapSql(
  input: SaveDeckInput,
  cardCount: number,
  ownerId: string,
  max: number,
) {
  return sql`insert into decks (name, game, format, cards, card_count, owner_id)
    select ${input.name}, ${input.game}, ${input.format ?? "standard"},
      ${JSON.stringify(input.cards)}::jsonb, ${cardCount}, ${ownerId}
    where (select count(*) from decks where owner_id = ${ownerId}) < ${max}
    returning id, edit_token as "editToken"`;
}

/** Cap-enforcing save: `null` means the owner is at the cap and nothing was written. */
export async function saveDeckWithinCap(
  input: SaveDeckInput,
  ownerId: string,
  max: number,
): Promise<{ id: string; editToken: string } | null> {
  const cardCount = input.cards.reduce((sum, c) => sum + c.count, 0);
  const db = getDb();
  const [, inserted] = await db.batch([
    db.execute(ownerLockSql(ownerId)),
    db.execute(insertWithinCapSql(input, cardCount, ownerId, max)),
  ]);
  const row = (inserted.rows as Array<{ id: string; editToken: string }>)[0];
  return row ? { id: row.id, editToken: row.editToken } : null;
}

// WHERE fragment for claimDeck: already yours, or you own fewer than `max`.
// Only race-free together with ownerLockSql in the same batch. Re-claiming a
// deck that is already yours never counts against the cap.
export function claimWithinCap(ownerId: string, max: number) {
  return or(
    eq(decks.ownerId, ownerId),
    sql`(select count(*) from ${decks} d where d.owner_id = ${ownerId}) < ${max}`,
  );
}

export async function countDecksByOwner(ownerId: string): Promise<number> {
  const [row] = await getDb()
    .select({ n: sql<number>`count(*)::int` })
    .from(decks)
    .where(eq(decks.ownerId, ownerId));
  return row?.n ?? 0;
}

export async function claimDeck(
  id: string,
  editToken: string,
  ownerId: string,
  maxOwned?: number | null,
): Promise<{ ok: true } | { error: string }> {
  const db = getDb();
  const update = db
    .update(decks)
    .set({ ownerId })
    .where(
      and(
        eq(decks.id, id),
        eq(decks.editToken, editToken),
        or(isNull(decks.ownerId), eq(decks.ownerId, ownerId)),
        maxOwned == null ? undefined : claimWithinCap(ownerId, maxOwned),
      ),
    )
    .returning({ id: decks.id });
  // Capped claims run lock-then-update in one transaction (see ownerLockSql).
  const row =
    maxOwned == null
      ? (await update)[0]
      : (await db.batch([db.execute(ownerLockSql(ownerId)), update]))[1][0];
  if (!row) {
    return { error: "This deck can't be claimed — invalid link or owned by another account." };
  }
  return { ok: true };
}

/** Personal deck-list cap; the list route shows a "most recent" note at this length. */
export const DECK_LIST_LIMIT = 50;

export async function listDecksByOwner(
  ownerId: string,
  q?: string,
): Promise<
  Array<{
    id: string;
    editToken: string;
    name: string;
    game: "mtg" | "pokemon";
    format: string;
    cardCount: number;
    updatedAt: Date;
  }>
> {
  const conds = [eq(decks.ownerId, ownerId)];
  if (q?.trim()) conds.push(ilike(decks.name, nameLike(q.trim())));
  const rows = await getDb()
    .select({
      id: decks.id,
      editToken: decks.editToken,
      name: decks.name,
      game: decks.game,
      format: decks.format,
      cardCount: decks.cardCount,
      updatedAt: decks.updatedAt,
    })
    .from(decks)
    .where(and(...conds))
    .orderBy(desc(decks.updatedAt))
    .limit(DECK_LIST_LIMIT);
  return rows.map((r) => ({ ...r, game: r.game as "mtg" | "pokemon" }));
}

export type UpdateDeckResult = { ok: true } | { error: string };

/** Versions kept per deck (ADR 0005 AC-2). */
export const HISTORY_KEEP = 30;

// Copies the deck's CURRENT contents into deck_versions. Run it before the
// update, in the same batch, so a version is exactly "what the edit replaced".
export function recordVersionSql(id: string, editToken: string) {
  return sql`insert into deck_versions (deck_id, owner_id, name, format, cards, card_count)
    select id, owner_id, name, format, cards, card_count from decks
    where id = ${id} and edit_token = ${editToken} and owner_id is not null`;
}

// Keeps only the newest `keep` versions of one deck.
export function pruneVersionsSql(id: string, keep: number) {
  return sql`delete from deck_versions where deck_id = ${id} and id not in (
    select id from deck_versions where deck_id = ${id} order by created_at desc, id desc limit ${keep})`;
}

// Edit rights = possession of the edit token (share links omit it).
export async function updateDeck(
  id: string,
  editToken: string,
  input: SaveDeckInput,
  // The signed-in account making the edit, null when signed out.
  editorId: string | null,
  // ADR 0005: asked once per edit of an owned deck; true = also store the
  // previous contents as a version. Billing lives with the caller, not here.
  shouldRecordHistory?: (ownerId: string) => Promise<boolean>,
): Promise<UpdateDeckResult> {
  const cardCount = input.cards.reduce((sum, c) => sum + c.count, 0);

  // ADR 0002: a published deck that would fail validation is unpublished, and
  // the decision is made BEFORE the write so content and publish state change
  // in one atomic UPDATE (no window where illegal content stays published).
  // A validation engine error also clears publish (fail closed).
  const [current] = await getDb()
    .select({ publishedAt: decks.publishedAt, ownerId: decks.ownerId })
    .from(decks)
    .where(and(eq(decks.id, id), eq(decks.editToken, editToken)))
    .limit(1);
  if (!current) return { error: "Edit link is invalid or the deck was removed." };

  // A published deck carries its owner's username, so an edit by anyone else
  // with the link also unpublishes it until the owner publishes again.
  const outsideEdit = current.ownerId !== null && current.ownerId !== editorId;
  let publishedAt = outsideEdit ? null : current.publishedAt;
  if (publishedAt) {
    let issues: unknown[] | null;
    try {
      issues = validateDeck(input.game, input.cards, input.format ?? "standard");
    } catch {
      issues = null;
    }
    if (!staysPublished(true, issues)) publishedAt = null;
  }

  const db = getDb();
  const update = db
    .update(decks)
    .set({
      name: input.name,
      game: input.game,
      format: input.format ?? "standard",
      cards: input.cards,
      cardCount,
      publishedAt,
      updatedAt: new Date(),
    })
    .where(and(eq(decks.id, id), eq(decks.editToken, editToken)))
    .returning({ id: decks.id });

  // Fail closed: a failed or false check records nothing, and the edit still saves.
  let record = false;
  if (shouldRecordHistory && current.ownerId) {
    try {
      record = await shouldRecordHistory(current.ownerId);
    } catch {
      record = false;
    }
  }

  let row: { id: string } | undefined;
  if (record && current.ownerId) {
    // One transaction: lock, snapshot, update, prune. All or nothing.
    const result = await db.batch([
      db.execute(ownerLockSql(current.ownerId)),
      db.execute(recordVersionSql(id, editToken)),
      update,
      db.execute(pruneVersionsSql(id, HISTORY_KEEP)),
    ]);
    row = result[2][0];
  } else {
    [row] = await update;
  }
  if (!row) return { error: "Edit link is invalid or the deck was removed." };
  return { ok: true };
}

export async function getDeck(id: string): Promise<
  | {
      id: string;
      editToken: string;
      ownerId: string | null;
      publishedAt: Date | null;
      name: string;
      game: "mtg" | "pokemon";
      format: string;
      cards: StoredCard[];
      cardCount: number;
      createdAt: Date;
    }
  | null
> {
  if (!UUID_RE.test(id)) return null;
  const row = await getDb()
    .select()
    .from(decks)
    .where(eq(decks.id, id))
    .limit(1)
    .then((rows) => rows[0]);
  if (!row) return null;
  // Rows saved with the old TCGdex URL form still point at a 404.
  row.cards = ((row.cards ?? []) as StoredCard[]).map((c) =>
    c.image ? { ...c, image: fixTcgdexImage(c.image) } : c,
  );
  return {
    id: row.id,
    editToken: row.editToken,
    ownerId: row.ownerId,
    publishedAt: row.publishedAt,
    name: row.name,
    game: row.game as "mtg" | "pokemon",
    format: row.format,
    // Rows saved before the image check may hold any URL.
    cards: withSafeImages((row.cards ?? []) as StoredCard[]),
    cardCount: row.cardCount,
    createdAt: row.createdAt,
  };
}

export interface DirectoryFilters {
  game?: "mtg" | "pokemon";
  format?: string;
  page?: number;
  /** Case-insensitive deck-name contains filter (site search, NDA-392). */
  q?: string;
}

export const DIRECTORY_PAGE_SIZE = 24;

// Community directory query (ADR 0002): published rows, newest published
// first, bounded page. Out of range pages are handled by the caller
// (empty page > 1 falls back to page 1).
export async function listPublishedDecks(filters: DirectoryFilters): Promise<
  Array<{
    id: string;
    name: string;
    game: "mtg" | "pokemon";
    format: string;
    cardCount: number;
    publishedAt: Date;
    cards: StoredCard[];
    ownerId: string | null;
  }>
> {
  const page = Math.max(1, filters.page ?? 1);
  const conds = publishedConds(filters);

  const rows = await getDb()
    .select({
      id: decks.id,
      name: decks.name,
      game: decks.game,
      format: decks.format,
      cardCount: decks.cardCount,
      publishedAt: decks.publishedAt,
      cards: decks.cards,
      ownerId: decks.ownerId,
    })
    .from(decks)
    .where(and(...conds))
    .orderBy(desc(decks.publishedAt))
    .limit(DIRECTORY_PAGE_SIZE)
    .offset((page - 1) * DIRECTORY_PAGE_SIZE);

  return rows.map((r) => ({
    ...r,
    game: r.game as "mtg" | "pokemon",
    publishedAt: r.publishedAt as Date,
    cards: (r.cards ?? []) as StoredCard[],
  }));
}

// LIKE-contains pattern; %, _ and \ are escaped so user input stays literal.
// Exported for tests — this is the injection surface for q (NDA-392).
export function nameLike(q: string) {
  return `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
}

// Shared predicates for the published-deck directory (list + count must
// never drift apart — NDA-391).
function publishedConds(filters: Pick<DirectoryFilters, "game" | "format" | "q">) {
  const conds = [isNotNullColumn()];
  if (filters.game) conds.push(eq(decks.game, filters.game));
  if (filters.format) conds.push(eq(decks.format, filters.format));
  if (filters.q?.trim()) conds.push(ilike(decks.name, nameLike(filters.q.trim())));
  return conds;
}

// True directory total: the first page's length silently caps at
// DIRECTORY_PAGE_SIZE (NDA-391).
export async function countPublishedDecks(
  filters: Pick<DirectoryFilters, "game" | "format" | "q"> = {},
): Promise<number> {
  const rows = await getDb()
    .select({ n: count() })
    .from(decks)
    .where(and(...publishedConds(filters)));
  return rows[0]?.n ?? 0;
}

function isNotNullColumn() {
  // published_at IS NOT NULL — the partial index backs exactly this
  return sql`${decks.publishedAt} is not null`;
}
