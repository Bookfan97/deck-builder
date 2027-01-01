"use client";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { useState } from "react";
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
  // Two-step delete (NDA-391): no native confirm(); the destructive submit
  // only exists after the first click arms it, so canceling submits nothing.
  const [armed, setArmed] = useState(false);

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
          className={buttonVariants({ variant: "outline" })}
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
              className={buttonVariants({ variant: "outline" })}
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
            className={buttonVariants({ variant: "outline" })}
          >
            Publish to community
          </button>
        </form>
      )}
      {armed ? (
        <span
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Confirm deck deletion"
        >
          <span className="text-sm text-destructive">
            Delete this deck permanently?
          </span>
          <button
            type="button"
            onClick={() => setArmed(false)}
            className={buttonVariants({ variant: "outline" })}
          >
            Cancel
          </button>
          <form action={deleteDeckAction} className="contents">
            {hidden}
            <button
              type="submit"
              className={cn(buttonVariants({ variant: "outline" }), "text-destructive hover:text-destructive")}
            >
              Confirm delete
            </button>
          </form>
        </span>
      ) : (
        <button
          type="button"
          onClick={() => setArmed(true)}
          className={cn(buttonVariants({ variant: "outline" }), "text-destructive hover:text-destructive")}
        >
          Delete
        </button>
      )}
    </span>
  );
}
