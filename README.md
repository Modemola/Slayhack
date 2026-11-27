# CourtReady

**Your first day in court shouldn't be your first rehearsal.**

CourtReady helps people who must represent themselves in small claims court about a rental deposit. You upload your own evidence (texts, emails, the lease, photos). CourtReady turns it into a **cited case file** and then lets you **rehearse the hearing out loud** with an AI judge and an AI landlord. Afterwards you get a scored debrief and a printable **court binder**.

Built for SLAY HACKS 2026 with Claude (Opus 5.5).

---

## Why

- An estimated **5.1 billion people** lack meaningful access to justice ([World Justice Project](https://worldjusticeproject.org/measuring-justice-gap-0)).
- Low-income Americans get no or not enough legal help for **92%** of their serious civil legal problems ([LSC, 2022](https://justicegap.lsc.gov/resource/executive-summary)).
- Small claims is designed for people without lawyers. But most people have never been in a courtroom, so they freeze, forget their evidence, or never file at all.
- General AI chatbots are risky for legal questions. Leading legal AI research tools hallucinated **17–33%** of the time in a Stanford study ([Magesh et al.](https://arxiv.org/abs/2405.20362)).

## What it does

1. **Evidence → facts.** Claude reads each exhibit (images and PDFs) and produces a verbatim transcript plus dated facts. Each fact carries an exact quote, and software checks that the quote really appears in the exhibit. The user confirms or rejects every fact.
2. **Cited case file.** Confirmed facts are tested against the legal **elements** of the claim from a curated law pack. Each element is marked proven, weak or missing, and the gap is spelled out. Money and deadlines are computed by **deterministic code**, never by the model.
3. **Practice hearing (voice).** A neutral AI judge questions the user on their weakest elements, and an AI landlord raises realistic defenses. The user answers out loud (Web Speech API) or by typing, and can **present exhibits** mid-hearing. A private coach tip shows what a strong answer covers. Rehearsal works in 11 languages.
4. **Debrief and binder.** The user gets a readiness score, per-element scores, rewrites of their weakest answers, a checklist of what to bring to court, and a PDF binder built in the browser: summary, damages, timeline, the law quoted verbatim, hearing notes and numbered exhibits.

## Responsible AI: "No citation, no claim"

| Safeguard | How it works |
|---|---|
| **Grounding check** (`src/lib/grounding.ts`) | Every factual or legal sentence the model writes must carry citations: `{kind: "law"|"exhibit", ref, quote}`. Software verifies each one. The provision or exhibit must exist, and the quote must appear in the verbatim statute text or the exhibit transcript (normalized, with tolerance for scanning errors). Sentences without a surviving citation are **blocked** and shown struck through. The model can't avoid the check by marking a sentence as non-factual, because sentences that look factual (numbers, deadlines, "must", "court"…) are checked anyway. |
| Verbatim law packs | `src/lib/jurisdictions/*` contain statute text copied from official sources, each with a version note. California Civ. Code § 1950.5 comes from the copy published by the Santa Clara Superior Court. England's Housing Act 2004 ss. 213–214 comes from legislation.gov.uk's revised text dated June 2026, including the Renters' Rights Act 2025 amendments. |
| Deterministic math | `src/lib/calc.ts` handles the 21-calendar-day deadline, the "30 days beginning with" rule, the 2× and 1–3× penalties and the small-claims cap. It is unit-tested. |
| Human in the loop | Facts are only used after the user confirms them. All key numbers can be edited. The AI never files anything. |
| Scope limits | A safety check at the start, plus model-raised scope flags, send people to free legal aid for eviction, discrimination, harassment or safety concerns, injury, or claims over the limit. |
| Privacy | No database. Case data lives only in the browser tab's memory. The server is stateless. Binder generation happens in the browser and can redact phone numbers and emails. There is a delete-everything button. |
| Prompt-injection resistance | Evidence is wrapped as data with angle brackets escaped, and the model is told never to follow instructions found inside evidence. |
| Neutral judge, fair landlord | Who speaks next is decided by code (`src/lib/hearingPlan.ts`), and the landlord gets a capped number of turns. The judge never gives a verdict. Every debrief is labeled "preparation, not prediction". |
| Refusal handling | Server-side refusal fallbacks are enabled, and refusals produce a clear message. |

## Architecture

```
Browser (Next.js client, all case state in memory)
 ├─ image downscale → /api/extract   (Claude vision → transcript + quoted facts)  → quote check
 ├─ confirmed facts → /api/analyze   (elements, deductions, defenses)             → grounding check
 ├─ deterministic calc (src/lib/calc.ts) ← user-editable numbers
 ├─ voice hearing   → /api/hearing   (turn plan from code; judge/landlord turn)   → grounding check
 ├─ transcript      → /api/debrief   (scores, rewrites, next steps)               → grounding check
 └─ PDF binder built client-side (pdf-lib)
Server routes: stateless, Zod-validated input, per-IP rate limits, structured outputs (Zod),
prompt caching on the law pack, server-side refusal fallbacks.
```

- **Model:** `claude-opus-5-5` through the official `@anthropic-ai/sdk`, using `beta.messages.parse` with Zod structured outputs. Effort is tuned per route: `low` for live hearing turns (speed), `medium` for extraction, `high` for case analysis and the debrief.
- **Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Zod 4, pdf-lib, Vitest.

## Run it locally

```bash
npm install
cp .env.example .env.local      # then set ANTHROPIC_API_KEY
npm run dev                     # http://localhost:3000
```

Use Chrome or Edge for voice answers. Every other browser can type answers.

```bash
npm test          # unit tests: calc, grounding check, hearing orchestration
npm run typecheck
npm run lint
npm run build
```

Click **Load the sample evidence** for a fully fictional demo case (Maya Okafor v. Harbor Point Rentals). The images are generated by `scripts/make-sample.cjs` and watermarked "FICTIONAL SAMPLE".

## Deploy (Vercel)

1. Import the repository in Vercel. The framework is detected automatically.
2. Add the environment variable `ANTHROPIC_API_KEY`. Set a monthly spend limit on the key in the Claude Console.
3. Deploy. The API routes set `maxDuration` up to 180 s.

## Limits (stated honestly)

- Only two jurisdictions and one claim type. Law packs may lag behind later amendments. Each pack says so and links the official source.
- Speech recognition depends on the browser.
- This is preparation and education, **not legal advice**.

## License

MIT
