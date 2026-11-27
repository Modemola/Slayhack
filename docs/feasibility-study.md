# SLAY HACKS 2026: Feasibility Study

**Deadline:** 7 Dec 2026, 5:00pm EST · **Study date:** 27 Nov 2026 · **Team:** solo (owner oversees, Claude builds)

---

## 1. Summary

**Recommendation: build CourtReady, a voice-based courtroom rehearsal for people who have to go to small-claims court without a lawyer.**

You upload your real evidence: texts, emails, photos and the lease. CourtReady turns it into a cited case file. You then rehearse the hearing out loud with an AI judge and an AI opposing party, who question you on the weak spots in your evidence. Afterwards you get a debrief and a court-ready exhibit binder.

The first case type is security-deposit disputes. These are common among students and renters, and they're simple enough to build properly in 10 days.

Why it should win:
- **It's in a less crowded space.** All seven other ideas we checked already have 3–5 near-identical hackathon projects in 2026 (section 3).
- **It scores well on all five judging criteria,** and especially well on *AI Integration & Responsible Use*. Legal AI is where judges expect safeguards, and we show ours working live.
- **The demo is dramatic.** A voice judge asks, "Did you give the landlord your forwarding address in writing?" and the user has to answer.
- **It addresses a widely cited problem.** The World Justice Project estimates that about 5.1 billion people lack meaningful access to justice. Low-income Americans get no or not enough legal help for 92% of their serious civil legal problems (LSC 2022).
- **It can be sold.** Possible buyers are university student legal services, legal-aid organizations and court self-help centers.

On "absolutely unique": no idea is unique in late 2026. Every AI concept we searched for already had clones. What wins is a **less crowded space, a mechanism the clones don't have, and noticeably better execution.** CourtReady has all three.

---

## 2. How we decided

**What wins at SLAY HACKS.** The judging weights are Innovation 25%, Technical 25%, Impact 20%, AI and Responsible Use 15%, and UX and Presentation 15%. It's judged online on Devpost, so judges skim. In practice, the video and the first screen matter most.

Every candidate was scored 1–5 on:
1. **Saturation:** how many near-identical projects already exist. Researched, not guessed.
2. **Demo impact in the first 30 seconds.**
3. **Technical depth:** a multi-step pipeline, not a single prompt.
4. **Impact story:** a specific user, a real problem and a credible statistic.
5. **Responsible-AI story:** visible safeguards, not a disclaimer in the footer.
6. **Feasibility:** solo build in 10 days, with live hosting and no special hardware.
7. **Marketability:** who would pay for it.

---

## 3. Candidate scorecard

| # | Idea | Saturation (5 = open space) | Demo | Tech | Impact | Resp. AI | Feasible | Market | **Total /35** |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **CourtReady:** courtroom rehearsal from your own evidence | **4** | 5 | 5 | 5 | 5 | 4 | 4 | **32** |
| 2 | ClearPath: accessibility auditor that writes fixes | 3 | 4 | 5 | 4 | 4 | 3 | 4 | 27 |
| 3 | Photo of broken part → 3D-printable replacement | 1 | 5 | 5 | 3 | 3 | 3 | 3 | 23 |
| 4 | Real-time scam-call guardian for elderly people | 1 | 5 | 4 | 4 | 3 | 3 | 3 | 23 |
| 5 | Handwritten ledger → credit file for informal traders | 1 | 4 | 4 | 5 | 4 | 4 | 3 | 25 |
| 6 | Native-language voice form-filler for immigrants | 1 | 4 | 4 | 5 | 4 | 4 | 3 | 25 |
| 7 | Camera-based Socratic homework tutor | 1 | 4 | 4 | 3 | 3 | 4 | 3 | 22 |
| 8 | Contract red-flag scanner (FinePrint) | 1 | 3 | 3 | 3 | 3 | 5 | 3 | 21 |

### Competition found (why ideas 3–8 lost points)
- **Broken part → printable part:** *RePart* already does photo → OpenSCAD → render-and-compare-with-the-photo. *GhostPart*, PrintPal, FitPrint and Fab3D also exist.
- **Scam-call guardian:** SeniorSafe, Gini, OnGuardAI and Robokiller SeniorShield are commercial products. SilverGuard, GuardLine, GuardKall and foni.ai are hackathon projects, and Google ships the feature on Pixel phones.
- **Ledger → credit:** KadaiBook, VeraFi, LedgerLens (two different projects), QarzMitr and KudiLens have all been built, several in 2026.
- **Immigrant form-filler:** JustiGuide (startup), Passage, Formigrant, AmphiVox, Jan Sahayak and Form Buddy.
- **Socratic tutor:** Math-Tutor AI does live handwriting step-checking, and teech.ai does the same through a phone camera. There are dozens of App Store clones.
- **CourtReady's space:** *CourtRoom AI* (commercial, general mock trials with jury personas), *RePresent: Renter!* (a static game for Maine) and *Self Representation AI* (deadlines and organizing evidence). **None of them builds the rehearsal from the user's own evidence with a cited grounding check, and none targets students and renters with a free voice tool.** That gap is ours.

---

## 4. The product: CourtReady

**One-line pitch:** *"Your first day in court shouldn't be your first rehearsal."*

**Primary user:** a student or renter whose landlord kept their security deposit. Many never sue because court feels intimidating. Small claims is usually self-represented, and many US states bar lawyers from small claims entirely.

**Secondary users:** university student legal services (UCLA already guides students through these exact cases), legal-aid clinics and court self-help centers. These are the paying customers.

### User flow

1. **Evidence drop.** The user uploads screenshots of texts and emails, move-in and move-out photos and the lease PDF. Claude's vision reads everything and extracts dated facts.
2. **Case timeline with citations.** Every event is linked to the exhibit it came from ("Exhibit 3, text from 14 Aug"), so nothing is unsupported.
3. **Claim builder.** Facts are mapped to the *legal elements* of a deposit claim from a curated jurisdiction pack, which contains the statute text. A strength meter shows the gaps, for example: "⚠ No proof you sent a forwarding address."
   - Money is calculated **in code, not by the AI**: the deposit, minus itemized deductions, plus the statutory penalty where it applies.
4. **Hearing rehearsal (the main demo).** This is a voice conversation.
   - The **AI Judge** asks neutral, procedural questions that target the gaps in the case.
   - The **AI Landlord** raises realistic defenses, such as "That damage was beyond normal wear and tear."
   - The judge can ask, "Do you have evidence of that?", and the user taps the exhibit to present it.
5. **Debrief.** The user gets a per-element scorecard, their weakest answers with stronger rewrites, a one-page hearing script and a **printable exhibit binder PDF**.

### The responsible-AI layer (built into the product)

| Safeguard | What judges will see |
|---|---|
| **"No citation, no claim" check** | Every legal statement must cite the jurisdiction pack or a user exhibit. Anything uncited is blocked and labeled "unverified" in the UI. This addresses the documented 17–33% hallucination rate in legal AI tools (Stanford). |
| Deterministic money calculation | Dollar amounts come from code, not from the model. |
| Not legal advice + legal-aid handoff | When the case is beyond scope (eviction, discrimination, amounts over the cap), the app hands off to a legal-aid search. |
| Privacy | Personal data is redacted from exports, nothing is stored server-side by default, and there's a one-click delete. |
| Fairness | The judge persona is tested to be neutral. A user can rehearse in another language, and the binder is produced in English for court. |
| Transparency | A confidence label on every extracted fact, and the user confirms each one before it's used. |

---

## 5. Technical feasibility

| Component | Approach | Risk |
|---|---|---|
| App | Next.js (TypeScript), one deployable on Vercel. **No headless browser and no GPU needed.** | Low |
| AI | Claude Opus 5.5 through the official Anthropic SDK, using vision for screenshots and photos, PDF documents with citations, structured outputs for the timeline and claim map, and streaming for the hearing. | Low |
| Multi-agent hearing | A judge agent and a landlord agent with separate system prompts, plus an orchestrator that picks who speaks from the open gaps in the claim map. | Medium (prompt tuning) |
| Voice | Browser Web Speech API for speech-to-text and text-to-speech. It's free and works best in Chrome. A typed-answer fallback is always available. | Medium. Mitigated by the text fallback and by recording the demo in Chrome. |
| Jurisdiction pack | A hand-curated JSON file with statute text, elements, deadlines and the penalty formula. **California is the main pack, and England & Wales is the second, to show it works worldwide.** | Low. It's data entry plus verification. |
| Binder PDF | Generated server-side with a PDF library. | Low |
| Grounding check | A post-processing step: claims without citations are removed or labeled. | Medium. This is the technical centerpiece and gets dedicated testing. |

**Cost:** a full demo session uses roughly a few hundred thousand tokens at most, which is a few dollars at Opus 5.5 prices. Judging traffic should be manageable, and we'll add a per-session cap.

**Verdict: feasible for one builder in 10 days**, with about 2 days kept free for the video, the Devpost page and buffer.

---

## 6. Marketability

- **Business-to-consumer:** free for individuals, which is also the impact story.
- **Business-to-business (revenue):** per-seat licenses for university student legal services, legal-aid organizations and court self-help centers. They currently rely on static guides, and RePresent shows that legal-aid groups already fund rehearsal tools.
- **Expansion:** more jurisdiction packs, then more case types (unpaid wages, consumer refunds, small-business invoices). Packs are data, not code.
- **Main risk:** liability under unauthorized-practice-of-law rules. It's mitigated by positioning the product as education and preparation, which is how CourtRoom AI and RePresent operate, and by the citation-only design.

---

## 7. Risks and how we handle them

| Risk | Likelihood | Handling |
|---|---|---|
| Judges see "legal AI" as risky | Medium | Make the safeguards the headline: show the grounding check blocking a hallucination live in the video. |
| Voice is flaky during judging | Medium | Typed fallback, a pre-loaded sample case and a recorded video as the main evidence. |
| Legal content is wrong | Medium | Use only verbatim statute text in the packs. Show the source on every citation. Keep the scope narrow. |
| The live demo runs out of API credit | Low | Per-session token cap, plus a "sample case" mode that uses cached responses. |
| Scope creep | High | Section 8 is a hard cut list. |

---

## 8. Build plan (10 days)

| Day | Date | Deliverable |
|---|---|---|
| 1 | Fri 28 Nov | Repo scaffold, Next.js and Claude SDK wired up, deployment pipeline live, California jurisdiction pack drafted |
| 2 | Sat 29 Nov | Evidence upload, then vision extraction, then a confirmed fact list |
| 3 | Sun 30 Nov | Cited timeline and claim builder with the strength meter, plus the deterministic money calculation |
| 4 | Mon 1 Dec | Hearing engine: judge and landlord agents in text mode |
| 5 | Tue 2 Dec | Voice layer, exhibit presentation during the hearing, and the grounding check |
| 6 | Wed 3 Dec | Debrief scorecard and exhibit binder PDF |
| 7 | Thu 4 Dec | UI polish, England & Wales pack, sample case mode, privacy controls |
| 8 | Fri 5 Dec | **Feature freeze.** Bug fixes, cost caps, README with setup instructions |
| 9 | Sat 6 Dec | Demo video (owner records the voiceover from my script), screenshots, Devpost write-up, architecture diagram |
| 10 | Sun 7 Dec | **Submit by noon EST** (5 hours before the deadline). Final checks only. |

**Cut list if behind (in this order):** England & Wales pack → landlord agent (judge only) → voice (text only) → PDF binder (on-screen only). **Never cut:** the evidence → cited timeline → hearing → debrief loop.

---

## 9. Demo video plan (3 minutes)

1. **0:00–0:15 Hook:** "Maya's landlord kept her $1,800 deposit. Her hearing is Tuesday. She's never been to court."
2. **0:15–1:30 Live product:** drop the evidence, watch the cited timeline build, a gap warning appears, then the AI judge questions Maya by voice.
3. **1:30–2:00 Debrief:** the scorecard, a stronger rewritten answer and the binder PDF.
4. **2:00–2:30 Responsible AI:** the grounding check blocking an uncited claim live, privacy controls and the legal-aid handoff.
5. **2:30–3:00 Impact and market:** the 5.1 billion statistic, who pays, and the roadmap.

---

## 10. What the owner needs to provide

1. **An Anthropic API key.** It's entered through a secure form, never pasted into chat.
2. **A Vercel account,** free tier, for the live link.
3. **A voiceover** for the demo video, about 3 minutes, from the script.
4. **Final approval** of the idea and the name (CourtReady is a working title, and a trademark check is still to do).

---

## Sources
- World Justice Project, *Measuring the Justice Gap* (2019): https://worldjusticeproject.org/measuring-justice-gap-0
- LSC, *The Justice Gap* (2022): https://justicegap.lsc.gov/resource/executive-summary
- Self-representation in small claims: https://www.legalmatch.com/law-library/article/small-claims-courts.html · https://lawyers.nolo.com/legal-encyclopedia/free-books/renters-rights-book/chapter13-4.html
- UCLA Student Legal Services on small claims: https://studentlegal.ucla.edu/media/65
- CA deposit rules (21 days, up to 2× penalty): https://www.disabilityrightsca.org/node/3925
- Legal AI hallucination rates and competitors: https://killdebt.com/blog/can-you-recommend-a-list-of-online-services-that-offer-ai-courtroom-simulations-or-mock-trials-to-practice-how-to-answer-a-debt-summons · https://www.courtroomai.io/ · https://ptla.org/represent-renter-game · https://selfrepresentationai.com/
- Competitor evidence for the rejected ideas: https://github.com/Genkryptos/repart · https://github.com/rudycelekli/ghostpart · https://betakit.com/onguardai-launches-app-to-flag-scam-calls-in-real-time/ · https://devpost.com/software/silverguard-f1qb5s · https://github.com/Ashok-461999/kadaibook · https://github.com/aaronmalunga/LedgerLens · https://github.com/waniairfan569/qarzmitr · https://techcrunch.com/2025/11/26/justiguide-wants-to-use-ai-to-help-people-navigate-the-u-s-immigration-system · https://devpost.com/software/passage-mwcdo8 · https://devpost.com/software/formigrant · https://apps.apple.com/app/id6755323891 · https://devpost.com/software/teech-ai
- Recent Devpost winning patterns: https://tensorhack.com/winners
