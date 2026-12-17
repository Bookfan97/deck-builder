import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Deck Builder",
  description: "Build and validate trading card decks — MTG and Pokémon",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <header className="flex justify-end p-4">
            <ThemeToggle />
          </header>
          <main className="flex-1">{children}</main>
          <footer className="border-t px-4 py-4 text-center">
            <Link
              href="/affiliate-disclosure"
              className="text-xs text-muted-foreground underline-offset-4 hover:underline"
            >
              Affiliate disclosure
            </Link>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
