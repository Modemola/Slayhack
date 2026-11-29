# CourtReady

### Voice courtroom rehearsal and cited case files for people facing small claims court alone, powered by AI with a "no citation, no claim" safety check.

> Landlord kept your deposit? Upload your texts, emails and photos, get a case file where every legal claim is backed by a source, then practise your hearing out loud with an AI judge before the real one.

**Built for** SLAY HACKS 2026 · **Track** Global AI (Responsible AI) · **License** MIT

**Live:** [link: add after deploy] · **Demo video:** [link: add after recording]

**It's not a mock.** Open **`/proof`** on the live site. The real citation check and deadline calculator run in your browser with no AI and no key. Change one word of a statute quote and watch it get blocked. ([screenshot](evidence/screenshots/proof-page.png))

**Fastest way to judge this (under 5 minutes, no setup):**
1. `/proof`: see the safety checks work, and try to fool them.
2. `/prepare` → **▶ Watch a recorded run**: the full flow (evidence → case file → hearing → debrief → PDF binder) from a saved real run, using no AI quota.
3. Optional: **Run it live with the sample evidence** to see real AI calls.

---

## The problem
Small claims court exists so ordinary people can enforce their rights without a lawyer. But most people have never stood before a judge. They forget dates, can't find the right screenshot, or never file at all. Legal help is scarce: low-income Americans get no or not enough help for **92%** of serious civil legal problems ([LSC 2022](https://justicegap.lsc.gov/resource/executive-summary)), and an estimated **5.1 billion** people worldwide lack meaningful access to justice ([WJP](https://worldjusticeproject.org/measuring-justice-gap-0)). Meanwhile, legal AI tools hallucinated **17–33%** of the time in a [Stanford study](https://arxiv.org/abs/2405.20362).

## What CourtReady does
It turns the evidence someone already has into a court-ready case file, then lets them rehearse the hearing out loud with an AI judge and an AI landlord who question the weak spots. Every legal or factual statement the AI makes must quote the actual statute or the user's own evidence, and ordinary code verifies those quotes.

## How it works
1. **Read the evidence:** AI vision reads screenshots, PDFs and photos in one batched call and produces verbatim transcripts and dated facts. Each fact carries a quote, code checks that the quote exists, and **the user confirms every fact**.
2. **Build the case file:** each legal element is marked proven, weak or missing, with the gap explained. **Deadlines and money are computed by tested code**, never by the AI.
3. **Rehearse:** a voice hearing (speech-to-text and text-to-speech). **Code decides who speaks** (the judge opens and closes, the landlord gets at most 3 turns), and the AI decides what they say. Exhibits can be presented mid-hearing, and private coach tips are available. Works in 11 languages.
4. **Walk in ready:** a readiness score, stronger rewrites of weak answers, a bring-to-court checklist, and a **PDF binder built in the browser** with the law quoted verbatim and numbered exhibits.

## Why the AI is essential, and why it's safe
- **Essential:** reading messy screenshots and photos, mapping facts to legal elements, and running a realistic two-party hearing in the user's language aren't possible with rules alone.
- **Safe:** the AI is surrounded by checks it can't override:

| Safeguard | Where |
|---|---|
| "No citation, no claim": quotes verified against verbatim law or evidence; unverifiable sentences blocked and shown struck through | `src/lib/grounding.ts`, `/proof` |
| Deterministic deadlines and money (21 days in CA; "30 days beginning with" and 1×–3× in England) | `src/lib/calc.ts` |
| Human confirms every fact; every number editable; nothing filed automatically | Evidence and case file steps |
| Triage: eviction, discrimination, safety and injury routed to free legal aid | Start step, AI scope flags |
| Privacy: no database, case data only in the browser tab, binder built client-side with optional redaction, one-click delete | Whole app |
| Evidence treated as data (prompt-injection resistant); neutral judge; "preparation, not prediction" labels | `src/lib/prompts.ts` |
| Transparency: `/api/status` and the UI show which AI provider and model run, and its data policy | `src/lib/ai/` |

## AI implementation
- **Provider-neutral layer** (`src/lib/ai/`): **Google Gemini** (free tier: Flash-Lite for high-volume calls, Flash for deep analysis) or **Claude Opus 5.5** (structured outputs, server-side refusal fallbacks, prompt caching), chosen by environment variable with no code change.
- Every call uses **structured JSON output** validated by a Zod schema, with one automatic retry if the response is invalid.
- Tiers: `fast` for live hearing turns, `standard` for reading evidence, `deep` for case analysis and debrief.
- About 15 AI requests for a full run of the sample case.

## Law packs
| Jurisdiction | Law | Source |
|---|---|---|
| California | Civ. Code § 1950.5 | Santa Clara Superior Court published copy + CA Courts Self-Help Guide |
| England | Housing Act 2004 ss. 213–214 (as amended by the Renters' Rights Act 2025) | legislation.gov.uk revised text, 22 Jun 2026 |

## Run it yourself
```bash
npm install
cp .env.example .env.local   # set GEMINI_API_KEY (free at aistudio.google.com/apikey) or ANTHROPIC_API_KEY
npm run dev                  # http://localhost:3000
npm test                     # 33 unit tests
```
Use Chrome or Edge for voice answers; other browsers can type. **Deploy:** import into Vercel and add the same environment variable.

## Known limits
- **The live AI run of the full flow has not yet been verified.** It's pending an API key (see [evidence/phase2-flow-report.md](evidence/phase2-flow-report.md)). Everything that doesn't need AI is tested.
- Two jurisdictions and one claim type (deposits). The California source copy may predate later amendments, and the app says so.
- On Gemini's free tier, Google may use submitted content. The app discloses this and recommends the fictional sample.
- The free tier allows few requests per day, so the recorded run is the dependable demo path.
- Voice input depends on the browser.
- This is preparation and education, **not legal advice**.

## Evidence
[evidence/](evidence/): phase reports, test output (33/33), build output, screenshots.

## Feedback for AI providers
See [feedback.md](./feedback.md).

## Project docs
[hack.md](hack.md) (brief) · [prd.md](prd.md) · [docs/PRD-DELTA.md](docs/PRD-DELTA.md) · [design.md](design.md) · [docs/feasibility-study.md](docs/feasibility-study.md) · [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md)
