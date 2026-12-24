// @vitest-environment jsdom
// Component tests use createElement instead of JSX because the existing
// vitest include pattern only matches *.test.ts and /test never edits configs.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement as h } from "react";

const { captureException } = vi.hoisted(() => ({ captureException: vi.fn() }));
vi.mock("@sentry/nextjs", () => ({ captureException }));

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

import ErrorBoundary from "@/app/error";

// Vitest globals are off in this repo, so RTL cannot auto-register cleanup.
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  captureException.mockReset();
});

describe("route error boundary reporting (ADR 0006)", () => {
  it("reports a forced failure when Sentry is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", "https://key@example.com/1");
    render(
      h(ErrorBoundary, {
        error: new Error("forced failure NDA-304"),
        reset: vi.fn(),
      }),
    );
    await vi.waitFor(() =>
      expect(captureException).toHaveBeenCalledWith(
        expect.objectContaining({ message: "forced failure NDA-304" }),
      ),
    );
  });

  it("stays quiet without a DSN", () => {
    render(
      h(ErrorBoundary, {
        error: new Error("must not be reported"),
        reset: vi.fn(),
      }),
    );
    expect(captureException).not.toHaveBeenCalled();
  });
});
