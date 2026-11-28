import "server-only";
import { ApiError, GoogleGenAI, type Part } from "@google/genai";
import type { z } from "zod";
import { geminiSchema } from "./schema";
import {
  AiAuthError,
  AiProviderError,
  AiQuotaError,
  AiRefusalError,
  type AiPart,
  type ProviderInfo,
  type StructuredCall,
  type Tier,
} from "./types";

/**
 * Google Gemini (free tier friendly). Model names are configurable because
 * Google renames models often; the "-latest" aliases track current versions.
 * Free-tier quota is small, so the cheaper Flash-Lite model handles high-volume
 * calls (reading evidence, hearing turns) and Flash handles the 2 deep calls.
 */
const MODELS: Record<Tier, string> = {
  fast: process.env.GEMINI_FAST_MODEL || "gemini-flash-lite-latest",
  standard: process.env.GEMINI_STANDARD_MODEL || "gemini-flash-lite-latest",
  deep: process.env.GEMINI_DEEP_MODEL || "gemini-flash-latest",
};

export const geminiInfo: ProviderInfo = {
  id: "gemini",
  label: "Gemini (Google)",
  models: MODELS,
  dataNote:
    "This deployment uses Google's free Gemini API tier, where Google may use submitted content to improve its products. Use the fictional sample case, or redact personal details before uploading real evidence.",
};

let client: GoogleGenAI | null = null;
const getClient = () =>
  (client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { timeout: 120_000 } }));

function toParts(parts: AiPart[]): Part[] {
  return parts.map((p) => {
    if (p.type === "text") return { text: p.text };
    if (p.type === "pdf") return { inlineData: { mimeType: "application/pdf", data: p.data } };
    return { inlineData: { mimeType: p.mediaType, data: p.data } };
  });
}

export async function geminiStructured<S extends z.ZodType>(opts: StructuredCall<S>): Promise<z.infer<S>> {
  const model = MODELS[opts.tier];
  const responseJsonSchema = geminiSchema(opts.schema);
  let lastIssue = "";

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await getClient().models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: toParts(
              attempt === 0
                ? opts.parts
                : [...opts.parts, { type: "text", text: `Your previous answer was invalid (${lastIssue}). Return JSON matching the schema exactly.` }],
            ),
          },
        ],
        config: {
          systemInstruction: opts.system,
          responseMimeType: "application/json",
          responseJsonSchema,
          maxOutputTokens: opts.maxTokens ?? 16_000,
        },
      });

      if (res.promptFeedback?.blockReason) throw new AiRefusalError("The AI declined this request.");
      const finish = res.candidates?.[0]?.finishReason;
      if (finish === "SAFETY" || finish === "PROHIBITED_CONTENT" || finish === "BLOCKLIST") {
        throw new AiRefusalError("The AI declined this request.");
      }
      const text = res.text;
      if (!text) {
        lastIssue = "empty response";
        continue;
      }
      let json: unknown;
      try {
        json = JSON.parse(text);
      } catch {
        lastIssue = finish === "MAX_TOKENS" ? "response cut off" : "not valid JSON";
        continue;
      }
      const parsed = opts.schema.safeParse(json);
      if (parsed.success) return parsed.data as z.infer<S>;
      lastIssue = parsed.error.issues
        .slice(0, 3)
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; ");
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 429) {
          throw new AiQuotaError(
            "The free AI quota for this demo is used up for now. Try the recorded sample run, or come back later.",
          );
        }
        if (err.status === 401 || err.status === 403) throw new AiAuthError("The server's Gemini API key is invalid.");
        if (err.status === 404) throw new AiProviderError(`AI model "${model}" is not available. Set GEMINI_*_MODEL.`, 404);
        throw new AiProviderError(`AI service error (${err.status}).`, err.status);
      }
      throw err;
    }
  }
  throw new AiProviderError(`The AI response did not match the expected format (${lastIssue}).`);
}
