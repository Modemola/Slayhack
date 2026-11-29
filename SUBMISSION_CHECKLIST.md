# Submission checklist: SLAY HACKS 2026 (deadline 7 Dec 2026, 5:00pm EST; target noon EST)

## Proof
- [x] Proof in the first lines of the README: `/proof` (runs with no AI)
- [x] `evidence/` folder with phase reports, test output, build output and screenshots
- [ ] Live AI run of the sample case recorded in `evidence/phase2-flow-report.md` (needs a key)
- [ ] `public/sample/recording.json` exported from that real run
- [x] No fake data in the main flow (the recorded run is labeled as a recording)

## Judge experience
- [ ] Live link (Vercel) works in a private window
- [x] Key-free way to see the core feature: `/proof`
- [ ] Recorded run works without AI quota
- [ ] Demo video 2–4 minutes, follows `docs/demo-video-script.md`, shows /proof tamper test
- [ ] Setup commands tested on a fresh clone

## Fit with the brief (hack.md)
- [x] Innovation 25%: evidence-grounded voice rehearsal (gap in the market, see feasibility study)
- [x] Technical 25%: multimodal extraction, multi-agent hearing, deterministic checks, tests
- [x] Impact 20%: access to justice; statistics cited; buyers named
- [x] AI and Responsible Use 15%: grounding check, human confirmation, triage, privacy, transparency
- [x] UX 15%: design.md, voice, binder, mobile
- [ ] All 7 required Devpost fields filled (paste from `docs/devpost-submission.md`)
- [ ] Screenshots uploaded to Devpost

## Extra credit
- [x] feedback.md
- [ ] 3+ Build-in-Public posts (drafts in `docs/build-in-public.md`)
- [x] Known limits section in the README

## Safety
- [ ] `git ls-files | grep -E '\.env|seed|key'` shows only `.env.example`
- [x] LICENSE file

## GitHub profile (owner)
- [ ] Repo public, with a description, topics and the live link
- [ ] Profile bio and pinned repo
