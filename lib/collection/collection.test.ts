import { describe, expect, it } from "vitest";
import { MAX_COLLECTION_ROWS, validateCollectionRows } from "./collection";

const row = { name: "Lightning Bolt", setCode: "lea", collectorNumber: "161", quantity: 4 };

describe("validateCollectionRows (server-action trust boundary)", () => {
  it("accepts a parsed row and trims the name", () => {
    const result = validateCollectionRows([{ ...row, name: "  Lightning Bolt  " }]);
    expect(result).toEqual({ ok: true, data: [{ ...row }] });
  });
  it("normalises set codes to lowercase (server never trusts the client casing)", () => {
    const result = validateCollectionRows([{ ...row, setCode: "LEA" }]);
    expect(result.ok && result.data[0].setCode).toBe("lea");
  });
  it("rejects non-arrays, empty input and oversized batches", () => {
    expect(validateCollectionRows(null).ok).toBe(false);
    expect(validateCollectionRows("nope").ok).toBe(false);
    expect(validateCollectionRows([]).ok).toBe(false);
    const huge = Array.from({ length: MAX_COLLECTION_ROWS + 1 }, () => row);
    expect(validateCollectionRows(huge).ok).toBe(false);
  });
  it("rejects bad names, quantities and oversized fields", () => {
    expect(validateCollectionRows([{ ...row, name: "" }]).ok).toBe(false);
    expect(validateCollectionRows([{ ...row, name: "x".repeat(201) }]).ok).toBe(false);
    expect(validateCollectionRows([{ ...row, quantity: 0 }]).ok).toBe(false);
    expect(validateCollectionRows([{ ...row, quantity: 1.5 }]).ok).toBe(false);
    expect(validateCollectionRows([{ ...row, quantity: 1000 }]).ok).toBe(false);
    expect(validateCollectionRows([{ ...row, setCode: "x".repeat(11) }]).ok).toBe(false);
    expect(validateCollectionRows([{ ...row, collectorNumber: "x".repeat(21) }]).ok).toBe(false);
    expect(validateCollectionRows([{ ...row, extra: "field" }]).ok).toBe(true);
  });
});
