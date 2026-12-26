// @vitest-environment jsdom
// Component tests use createElement instead of JSX because the existing
// vitest include pattern only matches *.test.ts and /test never edits configs.
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement as h } from "react";

import { EmptyState, ErrorState } from "@/components/ui/feedback";
import { Skeleton } from "@/components/ui/skeleton";

afterEach(() => {
  cleanup();
});

describe("ErrorState", () => {
  it("announces the message as an alert", () => {
    render(h(ErrorState, { message: "Search failed" }));
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("Search failed");
  });

  it("offers no retry button when no handler is given", () => {
    render(h(ErrorState, { message: "Failed to load this card" }));
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("retries when the button is clicked", async () => {
    const onRetry = vi.fn();
    render(h(ErrorState, { message: "Search failed", onRetry }));
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders extra children (e.g. an upgrade link) after the message", () => {
    render(
      h(
        ErrorState,
        { message: "Free accounts keep 5 saved decks." },
        h("a", { href: "/pro" }, "See Pro"),
      ),
    );
    expect(screen.getByRole("link", { name: "See Pro" })).toBeDefined();
  });
});

describe("EmptyState", () => {
  it("announces the message politely as a status", () => {
    render(h(EmptyState, { message: "No cards found." }));
    const status = screen.getByRole("status");
    expect(status.textContent).toBe("No cards found.");
  });

  it("merges the caller's classes", () => {
    render(h(EmptyState, { message: "Empty", className: "p-4" }));
    expect(screen.getByRole("status").className).toContain("p-4");
  });
});

describe("Skeleton", () => {
  it("renders a hidden pulse block", () => {
    const { container } = render(h(Skeleton, { className: "h-12" }));
    const block = container.firstElementChild!;
    expect(block.getAttribute("aria-hidden")).toBe("true");
    expect(block.className).toContain("animate-pulse");
    expect(block.className).toContain("h-12");
  });
});
