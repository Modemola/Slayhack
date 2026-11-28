import { z } from "zod";

/**
 * Every factual or legal sentence the AI produces is a Segment with citations.
 * The grounding guard (src/lib/grounding.ts) verifies each citation against
 * the jurisdiction pack (verbatim statute text) or the user's own exhibits.
 */
export const CiteSchema = z.object({
  kind: z.enum(["law", "exhibit"]),
  /** Provision id (e.g. "ca-1950.5-g1") or exhibit id (e.g. "ex-3"). */
  ref: z.string(),
  /** Short verbatim quote from the provision or exhibit transcript. */
  quote: z.string(),
});
export type Cite = z.infer<typeof CiteSchema>;

export const SegmentSchema = z.object({
  text: z.string(),
  /** True if the sentence states a fact or a legal rule (must be cited). */
  assertion: z.boolean(),
  cites: z.array(CiteSchema),
});
export type Segment = z.infer<typeof SegmentSchema>;

export const FACT_CATEGORIES = [
  "deposit_paid",
  "tenancy_start",
  "move_out",
  "forwarding_address",
  "statement_received",
  "refund_received",
  "deduction",
  "condition_move_in",
  "condition_move_out",
  "deposit_protection",
  "prescribed_information",
  "demand_sent",
  "communication",
  "other",
] as const;

export const ExtractedFactSchema = z.object({
  date: z.string().nullable().describe("ISO date YYYY-MM-DD if known, else null"),
  description: z.string().describe("One neutral sentence describing the fact"),
  quote: z.string().describe("Verbatim text copied exactly from the transcript that supports this fact"),
  category: z.enum(FACT_CATEGORIES),
  amount: z.number().nullable().describe("Money amount involved, if any, as a number"),
  confidence: z.enum(["high", "medium", "low"]),
});
export type ExtractedFact = z.infer<typeof ExtractedFactSchema>;

export const ExtractionSchema = z.object({
  docType: z.enum([
    "lease",
    "text_messages",
    "email",
    "letter",
    "itemized_statement",
    "receipt_or_bank_record",
    "photo_of_premises",
    "checklist_or_inspection",
    "other",
  ]),
  title: z.string().describe("Short neutral title, e.g. 'Text messages with landlord, Aug 31'"),
  transcript: z
    .string()
    .describe("All legible text, copied verbatim in reading order. For photos with no text, a careful neutral visual description prefixed 'PHOTO:'"),
  facts: z.array(ExtractedFactSchema),
  warnings: z.array(z.string()).describe("Legibility problems, missing dates, possible edits, personal data of third parties"),
});
export type Extraction = z.infer<typeof ExtractionSchema>;

/** Several exhibits read in one AI call (saves free-tier quota). */
export const ExtractionBatchSchema = z.object({
  results: z.array(ExtractionSchema.extend({ exhibitId: z.string().describe("The id of the exhibit this result describes, e.g. ex-2") })),
});

export const KeyNumbersSchema = z.object({
  tenantName: z.string().nullable(),
  landlordName: z.string().nullable(),
  depositAmount: z.number().nullable(),
  depositPaidDate: z.string().nullable(),
  amountReturned: z.number().nullable(),
  moveOutDate: z.string().nullable(),
  forwardingAddressDate: z.string().nullable(),
  statementReceivedDate: z.string().nullable().describe("Date itemized statement / refund arrived; null if never received"),
  depositProtectedDate: z.string().nullable().describe("England only: YYYY-MM-DD the deposit was protected in a scheme, 'never' if confirmed never protected, null if unknown"),
  prescribedInfoDate: z.string().nullable().describe("England only: YYYY-MM-DD the prescribed information was given, 'never' if confirmed never given, null if unknown"),
  tenancyEnded: z.boolean().nullable(),
});
export type KeyNumbers = z.infer<typeof KeyNumbersSchema>;

export const DeductionSchema = z.object({
  description: z.string(),
  amount: z.number(),
  receiptProvided: z.boolean().nullable(),
  concern: z.enum(["wear_and_tear", "pre_existing", "excessive_cleaning", "undocumented", "unclear", "none"]),
  exhibitIds: z.array(z.string()),
});
export type Deduction = z.infer<typeof DeductionSchema>;

export const ScopeFlagSchema = z.object({
  flag: z.enum(["eviction", "discrimination", "harassment_or_safety", "personal_injury", "over_limit", "not_a_deposit_case", "other_complex"]),
  detail: z.string(),
});

export const AnalysisSchema = z.object({
  caseTitle: z.string(),
  summary: z.array(SegmentSchema),
  numbers: KeyNumbersSchema,
  deductions: z.array(DeductionSchema),
  elements: z.array(
    z.object({
      elementId: z.string(),
      status: z.enum(["proven", "weak", "missing", "not_applicable"]),
      analysis: z.array(SegmentSchema),
      factIds: z.array(z.string()),
      gap: z.string().nullable().describe("What evidence would close the gap, or null"),
    }),
  ),
  landlordDefenses: z.array(
    z.object({
      defense: z.string(),
      response: z.array(SegmentSchema),
    }),
  ),
  scopeFlags: z.array(ScopeFlagSchema),
});
export type Analysis = z.infer<typeof AnalysisSchema>;

export const HearingTurnSchema = z.object({
  speaker: z.enum(["judge", "landlord"]),
  text: z.string().describe("What the speaker says aloud, 1-3 sentences"),
  purpose: z.enum(["opening", "question", "challenge", "exhibit_request", "follow_up", "closing"]),
  targetElementId: z.string().nullable(),
  expectsExhibit: z.boolean(),
  cites: z.array(CiteSchema),
  coachNote: z
    .string()
    .describe("Private tip for the user (not spoken): what a strong answer would cover. Empty when closing."),
});
export type HearingTurn = z.infer<typeof HearingTurnSchema>;

export const DebriefSchema = z.object({
  readiness: z.number().describe("0-100 readiness score"),
  outlook: z.enum(["strong", "moderate", "weak"]),
  headline: z.string(),
  elementScores: z.array(
    z.object({ elementId: z.string(), score: z.number().describe("0-3"), note: z.string() }),
  ),
  strengths: z.array(z.string()),
  improvements: z.array(
    z.object({
      question: z.string(),
      yourAnswer: z.string(),
      issue: z.string(),
      betterAnswer: z.array(SegmentSchema),
    }),
  ),
  bringToCourt: z.array(z.string()),
  nextSteps: z.array(SegmentSchema),
});
export type Debrief = z.infer<typeof DebriefSchema>;

/* ---------- Client-side domain objects ---------- */

export interface Exhibit {
  id: string; // "ex-1"
  label: string; // "Exhibit 1"
  fileName: string;
  mediaType: string;
  /** base64 (no data: prefix); kept only in the browser */
  data: string;
  status: "pending" | "reading" | "done" | "error";
  error?: string;
  extraction?: Extraction;
}

export interface Fact extends ExtractedFact {
  id: string;
  exhibitId: string;
  state: "unreviewed" | "confirmed" | "rejected";
  /** True if the grounding guard found the quote in the exhibit transcript. */
  quoteVerified: boolean;
}

export interface TranscriptLine {
  id: string;
  speaker: "judge" | "landlord" | "you";
  text: string;
  exhibitId?: string;
  turn?: HearingTurn;
  grounding?: SegmentCheck[];
}

export interface CiteCheck extends Cite {
  ok: boolean;
  reason?: string;
}
export interface SegmentCheck {
  text: string;
  assertion: boolean;
  status: "verified" | "blocked" | "plain";
  cites: CiteCheck[];
}
