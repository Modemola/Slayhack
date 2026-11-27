import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";

export const MODEL = "claude-opus-5-5";

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    throw new AiUnavailableError("The server has no ANTHROPIC_API_KEY configured.");
  }
  client ??= new Anthropic({ maxRetries: 2, timeout: 120_000 });
  return client;
}

export class AiUnavailableError extends Error {}
export class AiRefusalError extends Error {}

type Effort = "low" | "medium" | "high";

export interface StructuredCall<S extends z.ZodType> {
  schema: S;
  system: string;
  content: Anthropic.Beta.BetaContentBlockParam[];
  effort: Effort;
  maxTokens?: number;
}

/**
 * One structured call to Claude. Uses:
 *  - structured outputs (Zod schema → validated JSON),
 *  - server-side refusal fallbacks ("default" routing),
 *  - prompt caching on the (stable) system prompt.
 */
export async function callStructured<S extends z.ZodType>(opts: StructuredCall<S>): Promise<z.infer<S>> {
  const c = getClient();
  const res = await c.beta.messages.parse({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 16_000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: opts.effort, format: betaZodOutputFormat(opts.schema) },
    system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: opts.content }],
  });

  if (res.stop_reason === "refusal") {
    throw new AiRefusalError("The AI declined this request.");
  }
  if (res.stop_reason === "max_tokens") {
    throw new Error("The AI response was cut off (max_tokens).");
  }
  if (res.parsed_output == null) {
    throw new Error("The AI response did not match the expected format.");
  }
  return res.parsed_output as z.infer<S>;
}

export function errorResponse(err: unknown): Response {
  if (err instanceof AiUnavailableError) {
    return Response.json({ error: err.message, code: "no_key" }, { status: 503 });
  }
  if (err instanceof AiRefusalError) {
    return Response.json({ error: err.message, code: "refusal" }, { status: 422 });
  }
  if (err instanceof Anthropic.RateLimitError) {
    return Response.json({ error: "The AI service is busy. Try again in a moment.", code: "rate_limit" }, { status: 429 });
  }
  if (err instanceof Anthropic.AuthenticationError) {
    return Response.json({ error: "The server's AI key is invalid.", code: "auth" }, { status: 503 });
  }
  if (err instanceof Anthropic.APIError) {
    return Response.json({ error: `AI service error (${err.status ?? "network"}).`, code: "api" }, { status: 502 });
  }
  console.error(err);
  return Response.json({ error: err instanceof Error ? err.message : "Unexpected error", code: "unknown" }, { status: 500 });
}
