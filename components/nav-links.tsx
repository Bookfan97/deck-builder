"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/decks/gallery", label: "Gallery" },
  { href: "/learn", label: "Learn" },
  { href: "/decks/community", label: "Community" },
  { href: "/cards", label: "Cards" },
  { href: "/decks/new", label: "Build" },
] as const;

/** Current-route cue: exact match only, `aria-current="page"` + rest-state
 *  underline (the filter-link pattern from context/ui-registry.md). */
export function NavLinks({ showCollection }: { showCollection: boolean }) {
  const pathname = usePathname();
  const links = showCollection
    ? [...LINKS, { href: "/collection", label: "Collection" }]
    : LINKS;
  return (
    <>
      {links.map((l) => {
        const current = pathname === l.href;
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={current ? "page" : undefined}
            className={
              current
                ? "text-foreground underline underline-offset-4"
                : "text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            }
          >
            {l.label}
          </Link>
        );
      })}
    </>
  );
}
