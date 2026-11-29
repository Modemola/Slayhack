# prd.md: CourtReady (v1, 27 Nov 2026)

## Problem
People who are owed a rental deposit often never go to small claims court, or lose because they are unprepared. They don't know which facts matter, can't find their evidence under pressure, and have never been questioned by a judge. Legal aid can't meet demand: low-income Americans get no or not enough help for 92% of serious civil legal problems (LSC 2022), and WJP estimates 5.1 billion people lack meaningful access to justice. General chatbots hallucinate law (17–33% even for legal AI tools, Stanford).

## User
- **Primary:** a student or renter whose landlord kept their deposit, preparing for small claims without a lawyer.
- **Buyers:** university student legal services, legal-aid clinics and court self-help centres (per-seat licence). Individuals use it free.

## Core flow
1. Choose a jurisdiction and run the safety triage. Eviction, discrimination, safety or injury cases go to legal aid.
2. Upload evidence. AI produces a verbatim transcript and dated facts with quotes. Each quote is checked by code, and the user confirms every fact.
3. Case file: each legal element marked proven, weak or missing, with gaps listed. Deterministic calculation of deadline and money. Likely landlord defenses. Grounding report.
4. Voice practice hearing: AI judge plus AI landlord. Code orchestrates who speaks. The user can present exhibits. Coach tips.
5. Debrief: readiness score, element scores, stronger rewritten answers, bring-to-court list. PDF binder built in the browser.

## AI
Structured outputs for every call, with a "no citation, no claim" grounding check after every call. Provider: Claude Opus 5.5 (see PRD-DELTA for the change to dual provider).

## Out of scope (v1)
Filing documents, e-service, jurisdictions beyond California and England, claims other than deposits, user accounts and storage.

## Success criteria
- Sample case runs end to end live in under 3 minutes.
- Grounding check blocks fabricated law in tests and in the demo.
- A judge can verify the core claims in under 5 minutes with no key (/proof).
