// Pure publish rules (ADR 0002): kept free of DB and auth imports so the
// gate logic is unit testable and the actions stay thin.

/** Publish needs the edit link (capability) plus sign in (identity), and the
 * deck must be unclaimed or already theirs. */
export function canPublish(
  ownerId: string | null,
  userId: string | null,
): boolean {
  if (!userId) return false;
  return ownerId === null || ownerId === userId;
}

/**
 * Decision after a save: a published deck stays published only if the new
 * content passes validation. `issues === null` means the validation engine
 * itself failed, and the gate fails closed (ADR 0002 invariants).
 */
export function staysPublished(
  wasPublished: boolean,
  issues: unknown[] | null,
): boolean {
  if (!wasPublished) return false;
  if (issues === null) return false;
  return issues.length === 0;
}
