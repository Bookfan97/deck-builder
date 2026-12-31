import Link from "next/link";
import { Fragment } from "react";

/** Ancestor trail for detail routes. The page's h1 names the current page, so
 *  it is not repeated here. */
export function Breadcrumbs({
  trail,
}: {
  trail: { href: string; label: string }[];
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-sm text-muted-foreground print:hidden"
    >
      {trail.map((crumb, i) => (
        <Fragment key={crumb.href}>
          {i > 0 && <span aria-hidden="true">/</span>}
          <Link
            href={crumb.href}
            className="min-w-0 max-w-full truncate underline-offset-4 hover:text-foreground hover:underline"
          >
            {crumb.label}
          </Link>
        </Fragment>
      ))}
    </nav>
  );
}
