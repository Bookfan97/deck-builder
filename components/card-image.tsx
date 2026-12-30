"use client";

import { useState } from "react";
import Image from "next/image";

/** Card artwork with a visible fallback when the source CDN 404s — an empty
 *  bordered frame (and transparent alt) reads as a broken page. */
export function CardImage({
  src,
  alt,
  sizes,
  priority,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded bg-muted p-2 text-center text-xs text-foreground">
        Image unavailable
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className="object-contain"
      priority={priority}
      onError={() => setFailed(true)}
    />
  );
}
