import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { SiteSearch } from "@/components/site-search";
import { ClerkGate, AuthButtonSlot } from "@/components/clerk-slots";
import { billingConfig } from "@/lib/billing/checkout";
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

// Same base URL logic as app/sitemap.ts and app/robots.ts: social crawlers
// need absolute image URLs, and without metadataBase Next falls back to
// localhost (the "metadataBase ... not set" warning on every boot).
function baseUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl()),
  title: "Deck Builder",
  description: "Build and validate trading card decks — MTG and Pokémon",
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
      <header className="flex flex-wrap items-center justify-between gap-3 p-4 print:hidden">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link
            href="/"
            className="text-sm font-semibold tracking-tight"
            aria-label="Deck Builder home"
          >
            Deck Builder
          </Link>
          <nav aria-label="Main" className="flex gap-3 text-sm">
            <Link
              href="/decks/gallery"
              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Gallery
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
        <div className="flex items-center gap-3">
          <SiteSearch />
          <AuthButtonSlot />
          <ThemeToggle />
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <footer className="border-t px-4 py-4 text-center print:hidden">
        <Link
          href="/affiliate-disclosure"
          className="text-xs text-muted-foreground underline-offset-4 hover:underline"
        >
          Affiliate disclosure
        </Link>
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
