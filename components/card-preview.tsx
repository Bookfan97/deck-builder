"use client";

import Image from "next/image";
import { Dialog } from "radix-ui";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Button } from "@/components/ui/button";

export interface PreviewableCard {
  name: string;
  image?: string;
}

/**
 * Card thumbnail with a large preview on hover. `onEnlarge` adds tap/click to
 * enlarge. `interactive` renders a real button; leave it off inside a listbox
 * option or another button, where the thumbnail stays a pointer shortcut.
 */
export function CardThumb({
  card,
  interactive = false,
  onEnlarge,
}: {
  card: PreviewableCard;
  interactive?: boolean;
  onEnlarge?: (card: PreviewableCard) => void;
}) {
  if (!card.image) {
    return <span className="aspect-[5/7] w-10 shrink-0 rounded bg-muted" />;
  }
  const picture = (
    <Image src={card.image} alt="" fill sizes="40px" className="object-contain" />
  );
  const cls = "relative block aspect-[5/7] w-10 shrink-0 overflow-hidden rounded";
  return (
    <HoverCard openDelay={150} closeDelay={0}>
      <HoverCardTrigger asChild>
        {interactive ? (
          <button
            type="button"
            className={cls}
            aria-label={`Enlarge ${card.name}`}
            onClick={() => onEnlarge?.(card)}
          >
            {picture}
          </button>
        ) : (
          <span
            className={cls}
            onClick={
              onEnlarge &&
              ((e) => {
                e.stopPropagation();
                onEnlarge(card);
              })
            }
          >
            {picture}
          </span>
        )}
      </HoverCardTrigger>
      {/* Look-only: pointer-events-none, or a preview that opens under a
          resting pointer would take the hover and never close. */}
      <HoverCardContent
        side="right"
        align="start"
        className="pointer-events-none hidden w-64 p-1 sm:block"
        aria-hidden="true"
      >
        <Image
          src={card.image}
          alt=""
          width={488}
          height={680}
          className="h-auto w-full rounded-lg"
        />
      </HoverCardContent>
    </HoverCard>
  );
}

export function CardDialog({
  card,
  onClose,
}: {
  card: PreviewableCard | null;
  onClose: () => void;
}) {
  return (
    <Dialog.Root open={card !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/80" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-50 flex max-h-[90dvh] w-[min(20rem,90vw)] -translate-x-1/2 -translate-y-1/2 flex-col gap-2 overflow-y-auto rounded-lg border bg-popover p-2"
        >
          <Dialog.Title className="sr-only">{card?.name}</Dialog.Title>
          {card?.image && (
            <Image
              src={card.image}
              alt={card.name}
              width={488}
              height={680}
              className="h-auto w-full rounded-lg"
            />
          )}
          <Dialog.Close asChild>
            <Button type="button" variant="outline" size="lg">
              Close
            </Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
