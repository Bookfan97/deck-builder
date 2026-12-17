// @vitest-environment jsdom
// Component tests use createElement instead of JSX because the existing
// vitest include pattern only matches *.test.ts and /test never edits configs.
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { createElement as h } from "react";
import { GalleryIndex } from "@/components/gallery-index";
import type { GalleryDeck } from "@/content/gallery/types";

// Vitest globals are off in this repo, so RTL cannot auto-register cleanup.
afterEach(() => cleanup());

// Next Link only needs an anchor for these assertions.
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
  }) => h("a", { href, ...rest }, children),
}));

const decks: GalleryDeck[] = [
  {
    slug: "boros-tokens",
    name: "Boros Tokens Aggro",
    game: "mtg",
    format: "standard",
    archetype: "Aggro",
    blurb: "Go wide fast.",
    cards: [{ id: "a", name: "Sol Ring", count: 4, subtitle: "Artifact" }],
  },
  {
    slug: "mono-black",
    name: "Mono-Black Midrange",
    game: "mtg",
    format: "standard",
    archetype: "Midrange",
    blurb: "Removal and threats.",
    cards: [{ id: "b", name: "Swamp", count: 20, subtitle: "Basic Land" }],
  },
  {
    slug: "charizard-control",
    name: "Charizard ex Control",
    game: "pokemon",
    format: "standard",
    archetype: "Control",
    blurb: "One-shot pressure.",
    cards: [{ id: "c", name: "Charizard ex", count: 4, subtitle: "Pokémon — Stage 2" }],
  },
];

describe("GalleryIndex", () => {
  it("renders every deck as a card with its copy call to action (covers AC-1)", () => {
    render(h(GalleryIndex, { decks }));
    expect(screen.getByRole("heading", { name: "Boros Tokens Aggro" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Mono-Black Midrange" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Charizard ex Control" })).toBeInTheDocument();
    const ctas = screen.getAllByRole("link", { name: "Open a copy in the builder" });
    expect(ctas).toHaveLength(3);
    expect(ctas[0]).toHaveAttribute("href", "/decks/new?gallery=boros-tokens");
  });

  it("narrows to one game when its filter is pressed and back (covers AC-2)", async () => {
    const user = userEvent.setup();
    render(h(GalleryIndex, { decks }));

    await user.click(screen.getByRole("button", { name: "Pokémon" }));
    expect(screen.queryByRole("heading", { name: "Boros Tokens Aggro" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Charizard ex Control" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Magic" }));
    expect(screen.getByRole("heading", { name: "Boros Tokens Aggro" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Charizard ex Control" })).not.toBeInTheDocument();
  });

  it("shows the explicit empty line when a filter matches nothing (covers AC-2)", async () => {
    const user = userEvent.setup();
    // Only Magic decks in the data → Pokémon filter empties the list
    render(h(GalleryIndex, { decks: decks.filter((d) => d.game === "mtg") }));

    await user.click(screen.getByRole("button", { name: "Pokémon" }));
    expect(screen.getByText("No decks match this filter.")).toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  it("marks the active filter with aria-pressed (covers AC-2)", async () => {
    const user = userEvent.setup();
    render(h(GalleryIndex, { decks }));

    const all = screen.getByRole("button", { name: "All" });
    const pokemon = screen.getByRole("button", { name: "Pokémon" });
    expect(all).toHaveAttribute("aria-pressed", "true");
    expect(pokemon).toHaveAttribute("aria-pressed", "false");

    await user.click(pokemon);
    expect(pokemon).toHaveAttribute("aria-pressed", "true");
    expect(all).toHaveAttribute("aria-pressed", "false");
  });

  it("passes the per-deck price estimate through to the card (covers AC-7)", () => {
    render(
      h(GalleryIndex, {
        decks,
        priceBySlug: {
          "boros-tokens": { text: "≈ $64.00" },
          "mono-black": { text: "Price unavailable" },
        },
      }),
    );
    expect(screen.getByText("≈ $64.00")).toBeInTheDocument();
    const unavailable = screen.getByText("Price unavailable");
    expect(unavailable).toBeInTheDocument();
    // Zero coverage price renders muted, per AC-6/AC-7
    expect(unavailable.className).toContain("text-muted-foreground");
  });
});
