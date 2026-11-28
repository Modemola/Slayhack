import "server-only";
import type { z } from "zod";
import { claudeInfo, claudeStructured } from "./claude";
import { geminiInfo, geminiStructured } from "./gemini";
import {
  AiAuthError,
  AiProviderError,
  AiQuotaError,
  AiRefusalError,
  AiUnavailableError,
  type ProviderInfo,
  type StructuredCall,
} from "./types";

export * from "./types";

/**
 * Provider selection: AI_PROVIDER=claude|gemini wins; otherwise Claude if an
 * Anthropic key is configured, then Gemini. Swapping providers needs no code change.
 */
export function activeProvider(): ProviderInfo | null {
  const forced = process.env.AI_PROVIDER?.toLowerCase();
  const hasClaude = !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
  const hasGemini = !!process.env.GEMINI_API_KEY;
  if (forced === "claude") return hasClaude ? claudeInfo : null;
  if (forced === "gemini") return hasGemini ? geminiInfo : null;
  if (hasClaude) return claudeInfo;
  if (hasGemini) return geminiInfo;
  return null;
}

export async function callStructured<S extends z.ZodType>(opts: StructuredCall<S>): Promise<z.infer<S>> {
  const p = activeProvider();
  if (!p) throw new AiUnavailableError("No AI provider is configured on the server (set GEMINI_API_KEY or ANTHROPIC_API_KEY).");
  return p.id === "claude" ? claudeStructured(opts) : geminiStructured(opts);
}

export function errorResponse(err: unknown): Response {
  if (err instanceof AiUnavailableError) return Response.json({ error: err.message, code: "no_key" }, { status: 503 });
  if (err instanceof AiRefusalError) return Response.json({ error: err.message, code: "refusal" }, { status: 422 });
  if (err instanceof AiQuotaError) return Response.json({ error: err.message, code: "quota" }, { status: 429 });
  if (err instanceof AiAuthError) return Response.json({ error: err.message, code: "auth" }, { status: 503 });
  if (err instanceof AiProviderError) return Response.json({ error: err.message, code: "api" }, { status: 502 });
  console.error(err);
  return Response.json({ error: "Unexpected server error.", code: "unknown" }, { status: 500 });
}
