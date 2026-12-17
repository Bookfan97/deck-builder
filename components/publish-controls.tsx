"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { SignInButton, useUser } from "@clerk/nextjs";
import {
  publishDeckAction,
  unpublishDeckAction,
  deleteDeckAction,
} from "@/app/decks/community/actions";

// Owner controls for the deck view (ADR 0002). Rendered only when Clerk is
// configured; the server decides which state applies (see props).
export function PublishControls({
  deckId,
  editToken,
  signedIn,
  canEdit,
  ownerOk,
  published,
  validationFails,
}: {
  deckId: string;
  editToken: string;
  signedIn: boolean;
  canEdit: boolean;
  ownerOk: boolean;
  published: boolean;
  validationFails: boolean;
}) {
  const router = useRouter();
  const { isSignedIn } = useUser();

  // After the sign-in modal closes, refresh so the server re-renders the
  // publish state for the now signed-in user.
  const wasSignedIn = signedIn;
  useEffect(() => {
    if (!wasSignedIn && isSignedIn) router.refresh();
  }, [wasSignedIn, isSignedIn, router]);

  if (!signedIn) {
    // Only people holding the edit link are prospective publishers (AC-3).
    if (!canEdit) return null;
    return (
      <SignInButton mode="modal">
        <button
          type="button"
          className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
        >
          Sign in to publish
        </button>
      </SignInButton>
    );
  }

  if (!canEdit || !ownerOk) return null;

  const hidden = (
    <>
      <input type="hidden" name="id" value={deckId} />
      <input type="hidden" name="editToken" value={editToken} />
    </>
  );

  return (
    <span className="flex items-center gap-3">
      {published ? (
        <>
          <span className="text-sm text-success" role="status">
            Published ✓
          </span>
          <form action={unpublishDeckAction}>
            {hidden}
            <button
              type="submit"
              className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
            >
              Unpublish
            </button>
          </form>
        </>
      ) : validationFails ? (
        <span
          className="text-sm text-muted-foreground"
          title="Fix the validation issues listed above first"
        >
          Fix validation to publish
        </span>
      ) : (
        <form action={publishDeckAction}>
          {hidden}
          <button
            type="submit"
            className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
          >
            Publish to community
          </button>
        </form>
      )}
      <form
        action={deleteDeckAction}
        onSubmit={(e) => {
          if (!confirm("Delete this deck permanently? This cannot be undone.")) {
            e.preventDefault();
          }
        }}
      >
        {hidden}
        <button
          type="submit"
          className="rounded-md border px-3 py-1.5 text-sm text-destructive hover:bg-muted"
        >
          Delete
        </button>
      </form>
    </span>
  );
}
