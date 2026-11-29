# Phase 3: UI

**What works**
- Landing page, a 5-step preparation flow, citation pop-ups showing verbatim law and exhibit quotes, a voice hearing room (Web Speech API, with typed fallback), and the debrief with a PDF binder built in the browser.
- `next build` succeeds (see `build-output.txt`). Lint and type-check are clean.
- Mobile: at 390px width the pages have no horizontal scroll (scrollWidth = 390).
- Screenshots: `screenshots/landing.png`, `screenshots/start-step.png`.

**Not yet verified with live AI output:** the visual layout of the case file, hearing and debrief screens with real model responses. That's pending the phase 2 live run.

## Update 29 Nov 2026: end-to-end UI test (AI responses replaced by test fixtures)
`tests/e2e/smoke.cjs` drives the real app in Chromium through every step. Only the four AI endpoints are stubbed, with fixtures in `tests/e2e/fixtures.cjs`, and only inside the test. **14/14 checks passed** (`e2e-output.txt`):
- 5 exhibits read in one batched request; facts shown with verified quotes
- Deadline computed by code and shown MISSED; blocked hallucination shown struck through; grounding badge; claim amount
- Citation popover shows the verified statute text
- Hearing: the landlord interjects, Exhibit 3 is presented mid-hearing, and the judge closes
- Debrief readiness score; **PDF binder generated in the browser** (10 pages, `e2e-binder.pdf`); the blocked hallucination is correctly left out of the binder
- Delete-everything resets the app; **no browser console errors**

Bugs found and fixed by this test:
1. A 404 console error from probing for a recording that doesn't exist yet. Replaced with `public/sample/manifest.json`.
2. A doubled "§ §" in citation chips.

Screenshots: `screenshots/e2e-1-evidence.png` … `e2e-4-debrief.png`. In full-page screenshots the sticky header appears mid-page; that's a screenshot artifact, not a layout bug.

**Still to verify with live AI:** real model output quality, latency, and how the layout copes with longer real responses.
