import { describe, expect, it } from "vitest";
import { parseCollectionCsv } from "./csv";

// Dialects per research (Deck import export and site integrations): the
// header row picks the mapping, extra columns are ignored, order/case never
// matter, only Name is required.
describe("parseCollectionCsv dialects", () => {
  it("parses the Moxfield dialect (Count/Name/Edition/Collector Number, extras ignored)", () => {
    const csv = [
      "Count,Name,Edition,Condition,Language,Foil,Collector Number,Alter,Playtest Card,Purchase Price",
      "4,Lightning Bolt,LEA,NM,English,,161,,,$1.50",
      '1,"Sisay, Weatherlight Captain",MOM,NM,English,,218,,,',
    ].join("\n");
    const { rows, unmatched, error } = parseCollectionCsv(csv);
    expect(error).toBeUndefined();
    expect(unmatched).toEqual([]);
    expect(rows).toEqual([
      { name: "Lightning Bolt", setCode: "lea", collectorNumber: "161", quantity: 4 },
      // quoted field with a comma survives; set codes normalise to lowercase
      { name: "Sisay, Weatherlight Captain", setCode: "mom", collectorNumber: "218", quantity: 1 },
    ]);
  });

  it("parses the Archidekt dialect (Quantity/Edition Code/Collector Number)", () => {
    const csv = "Name,Edition Code,Collector Number,Quantity\nSol Ring,cmd,352,2";
    const { rows, unmatched } = parseCollectionCsv(csv);
    expect(unmatched).toEqual([]);
    expect(rows).toEqual([
      { name: "Sol Ring", setCode: "cmd", collectorNumber: "352", quantity: 2 },
    ]);
  });

  it("parses the MTGGoldfish dialect (Quantity/Card/Expansion)", () => {
    const csv = "Quantity,Card,Expansion,Price,Condition,Language,Foil\n3,Counterspell,ice,0.25,NM,English,";
    const { rows, unmatched } = parseCollectionCsv(csv);
    expect(unmatched).toEqual([]);
    expect(rows).toEqual([
      { name: "Counterspell", setCode: "ice", collectorNumber: "", quantity: 3 },
    ]);
  });

  it("parses the Deckbox dialect (Count/Name + tradelist columns ignored)", () => {
    const csv =
      "Count,Name,Edition,Tradelist Count,Signed,Artist Proof,My Price\n2,Lightning Bolt,LEA,1,no,no,1.00";
    const { rows } = parseCollectionCsv(csv);
    expect(rows).toEqual([
      { name: "Lightning Bolt", setCode: "lea", collectorNumber: "", quantity: 2 },
    ]);
  });

  it("header order and case never matter", () => {
    const csv = "collector NUMBER,QUANTITY,name\n7,1,Goblin";
    const { rows } = parseCollectionCsv(csv);
    expect(rows).toEqual([
      { name: "Goblin", setCode: "", collectorNumber: "7", quantity: 1 },
    ]);
  });

  it("defaults quantity to 1 when the column or value is absent (Moxfield: only Name required)", () => {
    const csv = "Name\nOrnithopter";
    const { rows, unmatched } = parseCollectionCsv(csv);
    expect(unmatched).toEqual([]);
    expect(rows).toEqual([{ name: "Ornithopter", setCode: "", collectorNumber: "", quantity: 1 }]);
  });

  it("handles CRLF line endings", () => {
    const csv = "Count,Name\r\n4,Lightning Bolt\r\n";
    expect(parseCollectionCsv(csv).rows[0].quantity).toBe(4);
  });

  it("merges duplicate rows in one file by summing (capped at 999)", () => {
    const csv = "Count,Name,Edition\n2,Forest,lea\n3,Forest,lea\n1,Forest,LEA";
    const { rows } = parseCollectionCsv(csv);
    expect(rows).toEqual([{ name: "Forest", setCode: "lea", collectorNumber: "", quantity: 6 }]);
  });

  it("reports bad quantity lines as unmatched, never silently drops them", () => {
    const csv = [
      "Count,Name",
      "four,Lightning Bolt",
      "0,Dark Ritual",
      "1000,Sol Ring",
      "2,Counterspell",
    ].join("\n");
    const { rows, unmatched } = parseCollectionCsv(csv);
    expect(rows).toHaveLength(1);
    expect(unmatched.map((u) => u.line)).toEqual([2, 3, 4]);
    expect(unmatched[0].reason).toMatch(/whole number/);
  });

  it("reports rows without a name as unmatched with their line number", () => {
    const csv = "Count,Name\n4,\n2,Sol Ring";
    const { rows, unmatched } = parseCollectionCsv(csv);
    expect(rows).toHaveLength(1);
    expect(unmatched).toEqual([{ line: 2, text: "4,", reason: "Missing card name." }]);
  });

  it("errors when there is no Name column or no content at all", () => {
    expect(parseCollectionCsv("").error).toMatch(/header row/);
    expect(parseCollectionCsv("foo,bar\n1,2").error).toMatch(/Name/);
    expect(parseCollectionCsv("Name\n").error).toMatch(/No card rows/);
  });
});
