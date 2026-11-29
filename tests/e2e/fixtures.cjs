// TEST FIXTURES ONLY: shaped like real API responses so the UI can be tested
// end to end without an AI key. Never served by the app, never shown to users.
const T = {
  "ex-1": "Harbor Point Rentals LLC — Residential Lease Agreement Page 3 of 9\n6. SECURITY DEPOSIT\nUpon execution of this Lease, Tenant shall deposit with Landlord the sum of $1,800.00 as a security deposit.",
  "ex-2": "Harbor Point Rentals LLC RECEIPT No. HP-55821\nDate August 25, 2025\nReceived from Maya Okafor\nSecurity Deposit $1,800.00\nTOTAL PAID $1,800.00",
  "ex-3": "MOVE-IN / MOVE-OUT INSPECTION CHECKLIST\nMove-in date: 09/01/2025\nBedroom — carpet Fair Stained near closet (approx. 2 ft), worn in walkway",
  "ex-4": "Mon, Aug 31, 2026 · 4:12 PM\nHi Dana — I've moved out today and dropped both keys in the office drop box. My new address for the deposit is 4417 Alder St, Apt 2, Oakland CA 94609.",
  "ex-5": "Security deposit disposition — 1180 Marrow Ln #3B\nDate: Fri, Oct 2, 2026, 3:18 PM\nBedroom carpet replacement (stained) $950.00\nRefund due to tenant $0.00\nReceipts are available upon request.",
};
const fact = (date, description, quote, category, amount = null) => ({ date, description, quote, category, amount, confidence: "high", quoteVerified: true });
const FACTS = {
  "ex-1": [fact(null, "Lease required a $1,800 security deposit.", "the sum of $1,800.00 as a security deposit", "deposit_paid", 1800)],
  "ex-2": [fact("2025-08-25", "Tenant paid the $1,800 deposit.", "Security Deposit $1,800.00", "deposit_paid", 1800)],
  "ex-3": [fact("2025-09-01", "Bedroom carpet was already stained at move-in.", "Stained near closet (approx. 2 ft)", "condition_move_in")],
  "ex-4": [
    fact("2026-08-31", "Tenant moved out and returned keys.", "I've moved out today and dropped both keys", "move_out"),
    fact("2026-08-31", "Tenant gave a forwarding address.", "My new address for the deposit is 4417 Alder St", "forwarding_address"),
  ],
  "ex-5": [
    fact("2026-10-02", "Landlord sent an itemized statement keeping the whole deposit.", "Refund due to tenant $0.00", "statement_received", 0),
    fact("2026-10-02", "Landlord deducted $950 for carpet replacement.", "Bedroom carpet replacement (stained) $950.00", "deduction", 950),
  ],
};
const TITLES = { "ex-1": "Lease, page 3", "ex-2": "Deposit receipt, Aug 25 2025", "ex-3": "Move-in checklist, Sep 1 2025", "ex-4": "Texts with landlord, Aug 31 2026", "ex-5": "Itemized statement email, Oct 2 2026" };

function extract(body) {
  return {
    results: body.exhibits.map((e) => ({
      exhibitId: e.id,
      extraction: { docType: "other", title: TITLES[e.id] ?? e.fileName, transcript: T[e.id] ?? "", facts: FACTS[e.id] ?? [], warnings: [] },
    })),
  };
}

const ok = (text, kind, ref, quote) => ({ text, assertion: true, status: "verified", cites: [{ kind, ref, quote, ok: true }] });
const blocked = (text) => ({ text, assertion: true, status: "blocked", cites: [{ kind: "law", ref: "ca-1950.5-l", quote: "triple damages", ok: false, reason: "Quote does not match the statute text" }] });

const analyze = {
  analysis: {
    caseTitle: "Okafor v. Harbor Point Rentals LLC",
    summary: [
      ok("Maya Okafor paid an $1,800 security deposit.", "exhibit", "ex-2", "Security Deposit $1,800.00"),
      ok("The landlord's statement arrived on October 2, 2026 and kept the full deposit.", "exhibit", "ex-5", "Refund due to tenant $0.00"),
      blocked("The tenant will automatically receive triple damages."),
    ],
    numbers: {
      tenantName: "Maya Okafor", landlordName: "Harbor Point Rentals LLC", depositAmount: 1800, depositPaidDate: "2025-08-25", amountReturned: 0,
      moveOutDate: "2026-08-31", forwardingAddressDate: "2026-08-31", statementReceivedDate: "2026-10-02", depositProtectedDate: null, prescribedInfoDate: null, tenancyEnded: true,
    },
    deductions: [{ description: "Bedroom carpet replacement", amount: 950, receiptProvided: false, concern: "pre_existing", exhibitIds: ["ex-5"] }],
    elements: [
      { elementId: "ca-deposit", status: "proven", analysis: [ok("The receipt shows the deposit was paid.", "exhibit", "ex-2", "TOTAL PAID $1,800.00")], factIds: [], gap: null },
      { elementId: "ca-vacated", status: "proven", analysis: [ok("The tenant moved out on August 31, 2026.", "exhibit", "ex-4", "I've moved out today")], factIds: [], gap: null },
      { elementId: "ca-deadline", status: "proven", analysis: [ok("The statement was due within 21 calendar days.", "law", "ca-1950.5-g1", "No later than 21 calendar days after the tenant has vacated the premises")], factIds: [], gap: null },
      { elementId: "ca-receipts", status: "weak", analysis: [ok("The email offered receipts only on request.", "exhibit", "ex-5", "Receipts are available upon request")], factIds: [], gap: "Send a written request for the receipts." },
      { elementId: "ca-improper", status: "proven", analysis: [ok("The carpet stain existed at move-in.", "exhibit", "ex-3", "Stained near closet")], factIds: [], gap: null },
      { elementId: "ca-address", status: "proven", analysis: [ok("A forwarding address was given.", "exhibit", "ex-4", "My new address for the deposit is 4417 Alder St")], factIds: [], gap: null },
      { elementId: "ca-badfaith", status: "weak", analysis: [], factIds: [], gap: "Show repeated ignored requests." },
      { elementId: "ca-forum", status: "missing", analysis: [], factIds: [], gap: "Send a written demand letter before filing." },
    ],
    landlordDefenses: [{ defense: "The carpet damage was beyond normal wear and tear.", response: [ok("The move-in checklist recorded the stain.", "exhibit", "ex-3", "Stained near closet")] }],
    scopeFlags: [],
  },
  grounding: { checked: 9, verified: 8, blocked: 1, badCites: 1 },
};

const TURNS = [
  { speaker: "judge", text: "Good morning. Ms. Okafor, please tell me why you are here and how much you are claiming.", purpose: "opening" },
  { speaker: "judge", text: "When did you move out, and did you give the landlord a forwarding address?", purpose: "question" },
  { speaker: "landlord", text: "Your Honor, the carpet had to be replaced. That is not normal wear and tear.", purpose: "challenge" },
  { speaker: "judge", text: "Ms. Okafor, how do you respond to that?", purpose: "follow_up" },
];
function hearing(body) {
  const ai = body.transcript.filter((l) => l.speaker !== "you").length;
  const closing = ai >= TURNS.length;
  const t = closing ? { speaker: "judge", text: "Thank you both. I will review the evidence and send a written decision.", purpose: "closing" } : TURNS[ai];
  return {
    turn: { ...t, targetElementId: null, expectsExhibit: false, cites: [], coachNote: closing ? "" : "Point to Exhibit 3, the move-in checklist." },
    grounding: { text: t.text, assertion: false, status: "plain", cites: [] },
    closing,
  };
}

const debrief = {
  debrief: {
    readiness: 72, outlook: "moderate", headline: "Strong evidence — tighten your answers on dates and documents.",
    elementScores: [{ elementId: "ca-deposit", score: 3, note: "Clear." }, { elementId: "ca-deadline", score: 2, note: "Name the exact dates." }],
    strengths: ["You presented the move-in checklist at the right moment."],
    improvements: [{ question: "When did you move out?", yourAnswer: "End of August.", issue: "Too vague.", betterAnswer: [ok("I moved out on August 31, 2026, as my text that day shows.", "exhibit", "ex-4", "I've moved out today")] }],
    bringToCourt: ["Three copies of every exhibit", "Your timeline"],
    nextSteps: [ok("Send a written demand letter and keep a copy.", "law", "ca-selfhelp-letter", "write a letter asking the landlord to return the security deposit")],
  },
  grounding: { checked: 2, verified: 2, blocked: 0, badCites: 0 },
};

module.exports = { extract, analyze, hearing, debrief };
