// @vitest-environment jsdom
// Component tests use createElement instead of JSX because the existing
// vitest include pattern only matches *.test.ts and /test never edits configs.
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement as h } from "react";

const deleteDeck = vi.fn();
vi.mock("@/app/decks/community/actions", () => ({
  publishDeckAction: vi.fn(),
  unpublishDeckAction: vi.fn(),
  deleteDeckAction: (...args: unknown[]) => deleteDeck(...args),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));
vi.mock("@clerk/nextjs", () => ({
  useUser: () => ({ isSignedIn: true }),
  SignInButton: ({ children }: { children: React.ReactNode }) => children,
}));

import { PublishControls } from "@/components/publish-controls";

let confirmSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  confirmSpy = vi.spyOn(window, "confirm").mockImplementation(() => true);
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  confirmSpy.mockRestore();
});

const props = {
  deckId: "d1",
  editToken: "t1",
  signedIn: true,
  canEdit: true,
  ownerOk: true,
  published: false,
  validationFails: false,
};

describe("PublishControls two-step delete (NDA-391)", () => {
  it("starts idle: Delete is a button, nothing destructive is armed", () => {
    render(h(PublishControls, props));
    expect(screen.getByRole("button", { name: "Delete" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Confirm delete" })).toBeNull();
  });

  it("arms on click without opening a native confirm dialog", async () => {
    render(h(PublishControls, props));
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(confirmSpy).not.toHaveBeenCalled();
    const group = screen.getByRole("group", { name: "Confirm deck deletion" });
    expect(group.textContent).toContain("Delete this deck permanently?");
    expect(
      screen.getByRole("button", { name: "Confirm delete" }),
    ).toBeDefined();
  });

  it("cancel disarms and submits nothing", async () => {
    render(h(PublishControls, props));
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    // Back to idle: the only submit control is gone, so nothing can fire.
    expect(screen.getByRole("button", { name: "Delete" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Confirm delete" })).toBeNull();
    expect(
      screen.queryByRole("group", { name: "Confirm deck deletion" }),
    ).toBeNull();
    expect(deleteDeck).not.toHaveBeenCalled();
  });
});
