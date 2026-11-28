import { describe, expect, it } from "vitest";
import { geminiSchema } from "../src/lib/ai/schema";
import { AnalysisSchema, DebriefSchema, ExtractionBatchSchema, HearingTurnSchema } from "../src/lib/schemas";

function walk(node: unknown, visit: (k: string, v: unknown) => void) {
  if (Array.isArray(node)) node.forEach((n) => walk(n, visit));
  else if (node && typeof node === "object")
    for (const [k, v] of Object.entries(node)) {
      visit(k, v);
      walk(v, visit);
    }
}

describe("Gemini JSON schema conversion", () => {
  for (const [name, s] of Object.entries({ AnalysisSchema, DebriefSchema, ExtractionBatchSchema, HearingTurnSchema })) {
    it(`${name}: no $schema / additionalProperties keys`, () => {
      const keys = new Set<string>();
      walk(geminiSchema(s), (k) => keys.add(k));
      expect(keys.has("$schema")).toBe(false);
      expect(keys.has("additionalProperties")).toBe(false);
      expect(keys.has("properties")).toBe(true);
    });
  }
  it("keeps nullable fields as anyOf with null", () => {
    const js = JSON.stringify(geminiSchema(HearingTurnSchema));
    expect(js).toContain('"type":"null"');
  });
});
