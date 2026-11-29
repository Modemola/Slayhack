# Feedback for AI providers

Friction we hit while building CourtReady, ranked by severity. Each item has steps to reproduce.

## Google Gemini API (`@google/genai` 3.6.1)
1. **Medium: published free-tier limits are hard to pin down.** Third-party guides from late 2026 disagree widely (from 20 to 1,500 requests per day for Flash), and model names change often. *Impact:* hard to plan a demo on the free tier. *Workaround:* we made model names configurable (`GEMINI_*_MODEL`) and batch requests. *Ask:* a stable, linkable per-model free-tier table.
2. **Low: Zod 4 `toJSONSchema` emits `type: ["string","null"]`.** We convert these to `anyOf` for the widest compatibility with `responseJsonSchema`. To reproduce, pass `z.string().nullable()` through `z.toJSONSchema`. *Ask:* document exactly which JSON Schema keywords are supported.

## Anthropic Claude API (`@anthropic-ai/sdk` 1.14.0)
1. **Medium (for students): no self-serve free tier.** Students without funds can't test Claude-specific features. We kept Claude as a first-class provider (structured outputs, refusal fallbacks, prompt caching) that switches on with one environment variable.
2. **Positive:** `beta.messages.parse` with Zod structured outputs and `fallbacks: "default"` was the cleanest path to safe, typed output.

## Cloud sandbox
1. **Low:** the secure credential vault only injects `Authorization: Bearer` headers, so a Gemini key (sent in `x-goog-api-key`) has to be an environment variable instead.
