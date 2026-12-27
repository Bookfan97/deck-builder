import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  // The suite inherits live card APIs and a shared dev database, so full
  // runs rotate one flaky failure (e2e audit 2026-12-25, re-confirmed by the
  // 2026-12-26 A/B run): retry once in CI and keep a trace of any failure
  // that survives the retry, so flakes arrive with evidence attached.
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev -- --port 3100",
    url: "http://localhost:3100",
    reuseExistingServer: !process.env.CI,
  },
});
