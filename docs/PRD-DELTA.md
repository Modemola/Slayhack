# PRD-DELTA: changes from prd.md, in order

1. **28 Nov 2026: Dual AI provider.** No funds for Claude API credits, so Gemini's free tier became the default when only `GEMINI_API_KEY` is set. Claude stays supported and is used automatically if `ANTHROPIC_API_KEY` is set. Flash-Lite handles high-volume calls and Flash handles the analysis and debrief. Consequence: the free tier may let Google use submitted data, so the app now shows a data-use notice and recommends the fictional sample.
2. **28 Nov 2026: Batched evidence reading.** Up to 6 exhibits per AI call (previously one per exhibit) to fit the free quota. A full sample run drops from about 19 to about 15 requests.
3. **28 Nov 2026: Recorded sample run.** Judges can replay one real, saved run without spending quota. It's clearly labeled as a recording, and the operator's typed hearing answers are disclosed.
4. **29 Nov 2026: /proof page.** Runs the grounding check and calculators live in the browser with no AI, so judging takes under 5 minutes (adapted from the hackathon playbook's "prove it works" principle; there's no on-chain component in this hackathon).
5. **27 Nov 2026: England pack text.** It uses the 2026 revised Housing Act text (Renters' Rights Act 2025: "assured tenancy" replaces "shorthold tenancy"). It's scoped to England, because Welsh tenancies now fall under the Renting Homes (Wales) Act 2016.
