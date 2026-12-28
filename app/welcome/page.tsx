import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Welcome | Deck Builder",
  robots: { index: false },
};

export default function WelcomePage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Welcome to Deck Builder</h1>
      <p className="mt-3 text-muted-foreground">Check your inbox for subscription details from Paddle.</p>
      <Button asChild className="mt-6 min-h-11 px-4">
        <Link href="/decks/new">Build a deck</Link>
      </Button>
      <Link href="/account" className="ml-4 text-sm underline underline-offset-4">Manage billing</Link>
    </div>
  );
}
