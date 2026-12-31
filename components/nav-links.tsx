"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";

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
        // Build is the site's main action: a button, pushed to the far edge
        // on phones.
        if (l.href === "/decks/new") {
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={current ? "page" : undefined}
              className={buttonVariants({
                size: "sm",
                className:
                  "ml-auto underline-offset-4 aria-[current=page]:underline lg:ml-1",
              })}
            >
              {l.label}
            </Link>
          );
        }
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
