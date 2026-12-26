// A user-supplied string containing `</script>` would end the JSON-LD element
// early and let the rest of the name be parsed as HTML — escape `<` so the
// serialized value can never break out of the script block.
export function jsonLdHtml(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
