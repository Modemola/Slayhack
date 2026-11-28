import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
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

const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
const EFFORT: Record<Tier, "low" | "medium" | "high"> = { fast: "low", standard: "medium", deep: "high" };

export const claudeInfo: ProviderInfo = {
  id: "claude",
  label: "Claude (Anthropic)",
  models: { fast: MODEL, standard: MODEL, deep: MODEL },
  dataNote: "Evidence is sent to Anthropic's API only to be read, under Anthropic's commercial data-retention policy.",
};

let client: Anthropic | null = null;
const getClient = () => (client ??= new Anthropic({ maxRetries: 2, timeout: 120_000 }));

function toBlocks(parts: AiPart[]): Anthropic.Beta.BetaContentBlockParam[] {
  return parts.map((p) => {
    if (p.type === "text") return { type: "text", text: p.text };
    if (p.type === "pdf") return { type: "document", source: { type: "base64", media_type: "application/pdf", data: p.data } };
    return { type: "image", source: { type: "base64", media_type: p.mediaType, data: p.data } };
  });
}

/**
 * Structured outputs (Zod), server-side refusal fallbacks, adaptive thinking with
 * effort per tier, and prompt caching on the stable system prompt (law pack).
 */
export async function claudeStructured<S extends z.ZodType>(opts: StructuredCall<S>): Promise<z.infer<S>> {
  try {
    const res = await getClient().beta.messages.parse({
      model: MODEL,
      max_tokens: opts.maxTokens ?? 16_000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: EFFORT[opts.tier], format: betaZodOutputFormat(opts.schema) },
      system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: toBlocks(opts.parts) }],
    });
    if (res.stop_reason === "refusal") throw new AiRefusalError("The AI declined this request.");
    if (res.stop_reason === "max_tokens") throw new AiProviderError("The AI response was cut off.");
    if (res.parsed_output == null) throw new AiProviderError("The AI response did not match the expected format.");
    return res.parsed_output as z.infer<S>;
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) throw new AiQuotaError("The AI service is busy. Try again in a moment.");
    if (err instanceof Anthropic.AuthenticationError) throw new AiAuthError("The server's Claude API key is invalid.");
    if (err instanceof Anthropic.APIError) throw new AiProviderError(`AI service error (${err.status ?? "network"}).`, err.status);
    throw err;
  }
}
