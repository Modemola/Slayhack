import type { z } from "zod";

/** Provider-neutral message parts. */
export type AiPart =
  | { type: "text"; text: string }
  | { type: "image"; mediaType: "image/jpeg" | "image/png" | "image/webp" | "image/gif"; data: string }
  | { type: "pdf"; data: string };

/**
 * fast     — live hearing turns (latency matters)
 * standard — reading evidence
 * deep     — legal analysis and debrief (quality matters)
 */
export type Tier = "fast" | "standard" | "deep";

export interface StructuredCall<S extends z.ZodType> {
  schema: S;
  system: string;
  parts: AiPart[];
  tier: Tier;
  maxTokens?: number;
}

export type ProviderId = "claude" | "gemini";

export interface ProviderInfo {
  id: ProviderId;
  label: string;
  models: Record<Tier, string>;
  /** Shown to users: how the provider may use submitted data. */
  dataNote: string;
}

export class AiUnavailableError extends Error {}
export class AiRefusalError extends Error {}
export class AiQuotaError extends Error {}
export class AiAuthError extends Error {}
export class AiProviderError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
  }
}
