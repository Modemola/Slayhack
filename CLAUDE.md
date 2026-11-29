# CourtReady

Voice courtroom rehearsal and cited case files for people who represent themselves in small claims deposit disputes. Built for SLAY HACKS 2026 (global AI hackathon, responsible AI focus).

## Source documents (never edit)
| File | Authority |
| --- | --- |
| hack.md | Hackathon brief and judging criteria |
| prd.md | Product and architecture |
| design.md | Visual design: theme, accent color, fonts, components |

Where the PRD and reality disagree, reality wins. Record every change in `docs/PRD-DELTA.md` as a numbered entry. Never silently edit the PRD.

## Non-negotiables
- **Verify against official sources.** Never write a package version, model name, API signature or legal rule from memory. Check the package source, the official docs or the statute text. If something can't be verified, mark it **UNVERIFIED** instead of guessing.
- **Law is verbatim.** Text in `src/lib/jurisdictions/*` is copied exactly from official sources and carries a `versionNote`. Never paraphrase it, because the grounding check matches quotes against it.
- **No citation, no claim.** Every factual or legal sentence the AI produces must be a `Segment` with citations and must pass `src/lib/grounding.ts`. Don't weaken the check to make output pass.
- **No AI arithmetic.** Money and deadlines come only from `src/lib/calc.ts`, and every rule change there gets a unit test.
- **No fake data.** The main flow never shows hand-written AI output. The recorded sample run must come from a real run and must be labeled as a recording.
- **Privacy.** No database and no server-side storage of case data. Never log evidence contents.
- **Proof first.** After each phase, write `evidence/<phase>-report.md` covering what works, the commands run, test output and screenshots.
- **Be honest about limits.** Keep the README's Known limits section current.
- **Follow design.md.** One accent color (brass) for the main action. No new colors or fonts without updating design.md.
- **Log provider friction.** AI API bugs and confusing errors go in `feedback.md` with severity and steps to reproduce.

## Commands
`npm test` · `npm run e2e` (needs a running app on :3100) · `npm run typecheck` · `npm run lint` · `npm run build` · `node scripts/make-sample.cjs` (sample images)

## Phases
0. Setup and deploy ✅
1. Core engine: law packs, grounding, calc ✅
2. End-to-end flow (extract → analyze → hearing → debrief) ✅ code; live AI run pending a key
3. UI per design.md ✅
4. Proof page, README, demo prep ⏳

Work one phase at a time. Don't start the next phase until the current one's evidence report exists.
