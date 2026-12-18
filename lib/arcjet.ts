import arcjet, { shield } from "@arcjet/next";

// Shared Arcjet client — route-specific rules go through aj.withRule() so
// clones share the decision cache (sibling constructors would not).
// Shield (SQLi/XSS/attack patterns) is the base rule everywhere, LIVE.
//
// Without ARCJET_KEY every decision is ERROR → fail-open (SDK ≥1.15.0),
// so CI and key-less builds run unprotected-but-alive; routes log the error.
export const aj = arcjet({
  key: process.env.ARCJET_KEY ?? "",
  rules: [shield({ mode: "LIVE" })],
});
