import { describe, expect, it } from "vitest";
import { jsonLdHtml } from "./json-ld";

describe("jsonLdHtml", () => {
  it("round-trips plain content unchanged", () => {
    const value = { name: "Raging Bolt Ancients", itemCount: 60 };
    const html = jsonLdHtml(value);
    expect(html).toBe(JSON.stringify(value));
    expect(JSON.parse(html)).toEqual(value);
  });

  it("cannot be broken out of with a script-closing deck name", () => {
    const evil = {
      name: "x</script><script>alert(1)</script>",
      itemCount: 60,
    };
    const html = jsonLdHtml(evil);
    expect(html).not.toContain("<");
    expect(html).not.toContain("</script>");
    // Still readable as JSON-LD once the browser parses the element.
    expect(JSON.parse(html)).toEqual(evil);
  });

  it("escapes every `<`, including in nested arrays", () => {
    const html = jsonLdHtml({ list: [{ name: "<a" }, { name: "b<c" }] });
    expect(html).not.toContain("<");
  });
});
