import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { SiteSearch } from "@/components/site-search";
import { ClerkGate, AuthButtonSlot } from "@/components/clerk-slots";
import { billingConfig } from "@/lib/billing/checkout";
import { siteUrl } from "@/lib/site-url";
import Link from "next/link";
import "./globals.css";

// Clerk code lives behind client slots (components/clerk-slots.tsx) so a
// keys-less build never ships or references Clerk chunks.

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Shared origin (lib/site-url.ts), same as robots and the sitemap. The
// "./" canonical resolves per page against metadataBase.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  alternates: { canonical: "./" },
  title: "Decklint",
  description: "Build and validate trading card decks — MTG and Pokémon",
  openGraph: { siteName: "Decklint", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const app = (
    <ThemeProvider>
      {/* Bypass block (SC 2.4.1): first tab stop on every page; #main takes
          focus via main's tabindex={-1}. */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Skip to main content
      </a>
      <header className="border-b print:hidden">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link
            href="/"
            className="text-sm font-semibold tracking-tight"
            aria-label="Decklint home"
          >
            Decklint
          </Link>
          <nav aria-label="Main" className="flex gap-3 text-sm">
            <Link
              href="/decks/gallery"
              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Gallery
            </Link>
            <Link
              href="/learn"
              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Learn
            </Link>
            <Link
              href="/decks/community"
              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Community
            </Link>
            <Link
              href="/cards"
              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Cards
            </Link>
            <Link
              href="/decks/new"
              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Build
            </Link>
            {billingConfig() && (
              <Link
                href="/collection"
                className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Collection
              </Link>
            )}
          </nav>
        </div>
        <div className="flex w-full flex-wrap items-center justify-end gap-2 lg:w-auto">
          <SiteSearch />
          <AuthButtonSlot />
          <ThemeToggle />
        </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <footer className="flex flex-wrap justify-center gap-x-4 gap-y-1 border-t px-4 py-4 print:hidden">
        {[
          ["/privacy", "Privacy"],
          ["/terms", "Terms"],
          ["/refund", "Refunds"],
          ["/affiliate-disclosure", "Affiliate disclosure"],
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            {label}
          </Link>
        ))}
      </footer>
    </ThemeProvider>
  );

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ClerkGate>{app}</ClerkGate>
      </body>
    </html>
  );
}
