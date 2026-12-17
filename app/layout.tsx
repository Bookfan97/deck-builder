import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthButton } from "@/components/auth-button";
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

const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export default function RootLayout({ children }: LayoutProps<"/">) {
  const app = (
    <ThemeProvider>
      <header className="flex items-center justify-end gap-3 p-4">
        <AuthButton />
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
  );

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {clerkKey ? <ClerkProvider>{app}</ClerkProvider> : app}
      </body>
    </html>
  );
}
