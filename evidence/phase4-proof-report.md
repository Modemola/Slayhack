# Phase 4: proof page

**What works:** `/proof` runs the real grounding check and calculators in the browser, with no AI and no key.
- Automated run (Playwright, 29 Nov 2026): **"5/5 checks behave as expected"**.
- Tamper test: changing the quote to "shall return the full deposit plus interest to the tenant" produced **⛔ BLOCKED**.
- California example: moved out 2026-08-31, statement on 2026-10-02, so the deadline was 2026-09-21 and was **MISSED**. Claim $1,800 plus up to $3,600.
- England example: received 2026-05-01, protected 2026-05-31, so the last day was 2026-05-30 and this is a **BREACH**. Award £1,000–£3,000.
- Mobile at 390px: no horizontal scroll.

Screenshot: `screenshots/proof-page.png`
