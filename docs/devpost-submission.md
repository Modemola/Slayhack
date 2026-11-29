# Devpost submission draft: CourtReady

> Paste each section into the matching Devpost field. Items in [brackets] need filling in after deploy and recording.

**Project name:** CourtReady
**Tagline:** Your first day in court shouldn't be your first rehearsal.
**Links:** Live demo [URL] · Video [URL] · GitHub [URL]

## Inspiration
Every year, millions of renters lose part or all of their security deposit. The law is usually on their side. California landlords have 21 days to return the deposit or itemize deductions, and bad faith can cost the landlord up to twice the deposit. Small claims court exists so people can enforce these rights without a lawyer. But most people have never stood in front of a judge. They freeze, forget dates, can't find the right screenshot, or never file at all.

Worldwide, an estimated 5.1 billion people lack meaningful access to justice (World Justice Project). In the US, low-income people get no or not enough legal help for 92% of their serious civil legal problems (LSC). We wanted to build the thing that sits between "I googled my rights" and "I can't afford a lawyer": **practice**.

## What it does
1. **Upload your evidence.** Claude reads every screenshot, email, lease page and photo and extracts dated facts. Each fact is tied to the exact words it came from, and you confirm each one.
2. **Get a cited case file.** Your facts are checked against the legal elements you must prove, gaps are flagged, and the money is calculated by code you can see and edit.
3. **Rehearse out loud.** An AI judge questions you on your weakest points, the AI landlord pushes back, and you can present exhibits mid-hearing. It works in 11 languages.
4. **Walk in ready.** You get a readiness score, stronger rewrites of your weakest answers, a "bring to court" checklist, and a printable binder with the law quoted word for word and every exhibit numbered.

## How we built it
- **A provider-neutral AI layer:** Google **Gemini** (free tier: Flash-Lite for high-volume calls, Flash for deep analysis) or **Claude Opus 5.5** (structured outputs, refusal fallbacks, prompt caching), switched with one environment variable. Every call returns **structured JSON validated against a Zod schema**. Evidence is read in one batched call to fit a $0 budget.
- **A /proof page:** the real citation check and calculators run in the judge's browser with no AI or key, so anyone can try to fool them.
- **Multimodal extraction:** vision on images and native PDF reading produce verbatim transcripts and quoted facts.
- **Multi-agent hearing:** separate judge and landlord roles. Code decides who speaks next (the judge opens and closes, and the landlord gets a capped number of interventions after the tenant answers). The model only decides what is said.
- **Voice:** the Web Speech API handles speech-to-text and text-to-speech, with a distinct voice for each role.
- **Law packs:** statute text copied verbatim from official sources. California's Civil Code § 1950.5 comes from the copy published by the Santa Clara Superior Court. England's Housing Act 2004 ss. 213–214 is the June 2026 revised text, including the **Renters' Rights Act 2025** amendments.
- **Stack:** Next.js 16, React 19, TypeScript, Tailwind 4, pdf-lib (binder generated entirely in the browser), Vitest (28 unit tests).

## Responsible AI
Legal AI that sounds confident but is wrong can cost someone their case. Leading legal AI tools hallucinated 17–33% of the time in a Stanford study. So we built CourtReady around one rule: **no citation, no claim.**
- Every factual or legal sentence must cite either the statute text or the user's own evidence. **Software, not the AI, verifies each quote.** Unverifiable sentences are blocked and shown struck through, and a grounding report ("14/15 claims verified") appears on every screen.
- **Money and deadlines are deterministic code** with unit tests. The model never does arithmetic.
- **Human in the loop:** facts are used only after the user confirms them. Every number is editable. Nothing is ever filed automatically.
- **Scope limits:** eviction, discrimination, harassment or safety concerns, and injury cases are routed to free legal aid.
- **Privacy:** there is no database, and case data lives only in the browser tab. The PDF binder is built client-side with optional redaction of contact details. One click deletes everything.
- **Prompt-injection resistance:** evidence is treated strictly as data.
- **Fairness:** the judge is neutral and never predicts a verdict. The landlord is portrayed realistically, not as a villain. Results are labeled "preparation, not prediction."

## Challenges we ran into
- Getting **current, verbatim law.** England's deposit law changed on 1 May 2026 under the Renters' Rights Act 2025, so we used the revised legislation text. Our California copy may predate later amendments, so the app says so and links the official source.
- **Fuzzy quote verification** that tolerates scanning noise while still rejecting paraphrases.
- Keeping the hearing **fast enough for voice**: low effort for turns, with code-based turn orchestration.

## Accomplishments we're proud of
- A grounding check that blocks hallucinated law **live**, in front of the user.
- Turning messy screenshots into a court-ready, numbered exhibit binder in about a minute.
- Correct deadline math in both jurisdictions: the 21 calendar days in California, and England's "30 days beginning with" rule, where day 1 is the day of receipt.

## What we learned
Trust in legal AI doesn't come from a better prompt. It comes from **verification outside the model** and from keeping a human in charge of the facts.

## What's next
- More jurisdiction packs and claim types (unpaid wages, consumer refunds, small-business invoices). These are data files, not code changes.
- Pilots with university student legal services and legal-aid clinics. That is the business model: per-seat licenses for institutions, free for individuals.
- Court-specific procedure packs and accessibility testing with screen-reader users.

## Built with
Google Gemini · Claude Opus 5.5 · Anthropic SDK · Google GenAI SDK · Next.js · React · TypeScript · Tailwind CSS · Zod · pdf-lib · Web Speech API · Vitest · Vercel
