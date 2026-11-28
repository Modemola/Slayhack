import { z } from "zod";

/** Zod → JSON Schema in the subset Gemini's responseJsonSchema accepts. */
export function geminiSchema(schema: z.ZodType): unknown {
  const js = z.toJSONSchema(schema, { target: "draft-2020-12", io: "output" }) as Record<string, unknown>;
  const strip = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(strip);
    if (node && typeof node === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(node)) {
        if (k === "$schema" || k === "additionalProperties") continue;
        out[k] = strip(v);
      }
      // {type: ["string","null"]} → {anyOf: [{type:"string",...}, {type:"null"}]} (widest support)
      if (Array.isArray(out.type)) {
        const { type, description, ...rest } = out as { type: string[]; description?: string };
        return {
          ...(description ? { description } : {}),
          anyOf: type.map((t) => (t === "null" ? { type: "null" } : { type: t, ...rest })),
        };
      }
      return out;
    }
    return node;
  };
  return strip(js);
}

