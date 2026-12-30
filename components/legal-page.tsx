import Link from "next/link";

export const OPERATOR = "Decklint";
export const LAST_UPDATED = "December 29, 2026";

// ponytail: stopgap until the site has a private contact form.
export function ContactLine() {
  return (
    <>
      open an issue on our{" "}
      <a
        href="https://github.com/Bookfan97/deck-builder/issues"
        className="underline underline-offset-4"
      >
        GitHub issues page
      </a>
      . Issues are public, so do not include personal details.
    </>
  );
}

export function LegalPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-1 text-2xl font-semibold">{title}</h1>
      <p className="mb-6 text-xs text-muted-foreground">
        Last updated {LAST_UPDATED}
      </p>
      <div className="space-y-6 text-sm leading-relaxed">{children}</div>
    </div>
  );
}

export function LegalSection({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-base font-semibold">{heading}</h2>
      {children}
    </section>
  );
}

export function LegalLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className="underline underline-offset-4">
      {children}
    </Link>
  );
}
