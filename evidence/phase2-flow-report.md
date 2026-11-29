# Phase 2: end-to-end flow

**What works (verified)**
- All five API routes build and validate input with Zod. Bad input returns `400 bad_request`, and a missing key returns a clear `503 no_key`, which shows in the UI as an error with a retry button.
- Provider switch: `/api/status` reports which provider is configured, or `{"configured":false}`.
- Sample case: 5 fictional, watermarked exhibits load into the flow and are sent in one batched request.

**Not yet verified: live AI calls.** No API key has been configured in the build environment yet. Once `GEMINI_API_KEY` (free) or `ANTHROPIC_API_KEY` is set, the next steps are:
1. Run the sample case end to end and record timings and request counts here.
2. Record the grounding statistics for the run (claims checked, verified, blocked).
3. Export `public/sample/recording.json` from that real run (`/prepare?record=1`), then set `"recording": true` in `public/sample/manifest.json`.

This report will be updated with the real results. Until then, the README's "It's not a mock" section points to /proof, which needs no AI.
