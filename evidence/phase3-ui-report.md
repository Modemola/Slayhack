# Phase 3: UI

**What works**
- Landing page, a 5-step preparation flow, citation pop-ups showing verbatim law and exhibit quotes, a voice hearing room (Web Speech API, with typed fallback), and the debrief with a PDF binder built in the browser.
- `next build` succeeds (see `build-output.txt`). Lint and type-check are clean.
- Mobile: at 390px width the pages have no horizontal scroll (scrollWidth = 390).
- Screenshots: `screenshots/landing.png`, `screenshots/start-step.png`.

**Not yet verified with live AI output:** the visual layout of the case file, hearing and debrief screens with real model responses. That's pending the phase 2 live run.
