// @vitest-environment jsdom
// Component tests use createElement instead of JSX because the existing
// vitest include pattern only matches *.test.ts and /test never edits configs.
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { createElement as h, type FunctionComponent } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { StoredCard } from "@/lib/decks";

const { saveDeckAction, updateDeckAction, push } = vi.hoisted(() => ({
  saveDeckAction: vi.fn(),
  updateDeckAction: vi.fn(),
  push: vi.fn(),
}));

vi.mock("@/app/decks/new/actions", () => ({ saveDeckAction, updateDeckAction }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("next/image", () => ({
  Image: (props: { src: string; alt: string }) => h("img", { src: props.src, alt: props.alt }),
}));

import { DeckBuilder } from "@/components/deck-builder";

type BuilderProps = NonNullable<Parameters<typeof DeckBuilder>[0]>;

const card = {
  id: "sol-ring",
  name: "Sol Ring",
  subtitle: "Artifact",
  image: null,
  count: 1,
} as unknown as StoredCard;

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

function stubFetch() {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => ({ cards: [] }) })),
  );
}

describe("deck builder save recovery", () => {
  it("a rejected save re-enables the button and announces the failure", async () => {
    stubFetch();
    saveDeckAction.mockRejectedValueOnce(new Error("offline"));
    const user = userEvent.setup();
    const props: BuilderProps = { initialDeck: [card], initialName: "Recovery Test" };
    render(h(DeckBuilder as FunctionComponent<BuilderProps>, props));

    await user.click(screen.getByRole("button", { name: "Save" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toMatch(/Saving failed/);
    // The button must not be stranded on "Saving…" forever.
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
    expect(push).not.toHaveBeenCalled();
  });

  it("a rejected update announces the failure and re-enables the button", async () => {
    stubFetch();
    updateDeckAction.mockRejectedValueOnce(new Error("offline"));
    const user = userEvent.setup();
    const props: BuilderProps = {
      deckId: "11111111-1111-4111-8111-111111111111",
      editToken: "tok",
      initialDeck: [card],
      initialName: "Recovery Test",
    };
    render(h(DeckBuilder as FunctionComponent<BuilderProps>, props));

    await user.click(screen.getByRole("button", { name: "Update" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toMatch(/Saving failed/);
    expect(screen.getByRole("button", { name: "Update" })).toBeEnabled();
  });
});
