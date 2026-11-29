# Phase 1: core engine

**What works**
- Law packs with verbatim statute text:
  - California Civil Code § 1950.5, copied from the Santa Clara Superior Court's published copy (downloaded 27 Nov 2026).
  - Housing Act 2004 ss. 213–214, from legislation.gov.uk XML (Statute Law Database, 22 Jun 2026), including the Renters' Rights Act 2025 amendments.
- Grounding check (`src/lib/grounding.ts`): verifies law and exhibit citations by fuzzy-matching quotes against the source. Blocks uncited assertions, and detects a sentence wrongly marked as non-factual.
- Calculators (`src/lib/calc.ts`):
  - California: the 21-calendar-day deadline, whether the statement was late or never sent, the over-$125 documentation rule, the up-to-2× bad-faith penalty, and the $12,500 small-claims cap.
  - England: the "30 days beginning with" rule (last day = receipt + 29), the 1×–3× award, and a "never" vs unknown distinction.
- Hearing orchestration (`src/lib/hearingPlan.ts`): code decides the speaker. The judge opens and closes, and the landlord gets at most 3 turns.

**Commands:** `npm test`, giving **33/33 passed** (see `test-output.txt`).

**Honest notes**
- The California source copy may predate later amendments. The app says so and links to the official source.
- leginfo.legislature.ca.gov blocks automated access, so we did not scrape it.
