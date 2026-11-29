# design.md: CourtReady

**Theme:** light, warm "court paper" (#faf7f0) with deep navy ink (#13233a). It should read like a well-organised legal file, not a startup dashboard, because the user is anxious and needs calm and credibility.

**One accent: brass (#8a6a2f).** Brass is the color of a courtroom's fittings, and in the app it means "your next step". It's used once per screen, on the main action (Load sample, Enter the courtroom, See my debrief) and for § law citations. Navy is used for primary but non-climactic buttons.

**Status colors** (functional, not decorative): green = verified or proven, amber = weak or warning, red = blocked or missing. A red strikethrough means the grounding check blocked a claim. That's the product's signature visual.

**Two fonts (system stacks, no network fetch):**
- Serif (Iowan Old Style / Palatino / Georgia) for headings, quotes and statute text. It feels like law.
- Sans (system-ui) for interface text. It's quick to read.

**Components:** cards with 1px warm borders, pill-shaped citation chips (§ for law in brass-soft, Ex. for exhibits in blue-soft), chat bubbles for the hearing (judge white, landlord parchment, you navy).

**Accessibility:** visible focus rings, `prefers-reduced-motion` respected, color never the only signal (icons and labels too), WCAG-AA contrast on paper.
