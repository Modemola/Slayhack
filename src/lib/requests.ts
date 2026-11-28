import { z } from "zod";
import { FACT_CATEGORIES, HearingTurnSchema } from "./schemas";

/** Request bodies are validated server-side; the client is untrusted. */

const MAX_B64 = 4_000_000; // ~3 MB file; Vercel bodies are capped at 4.5 MB

const ExhibitFile = z.object({
  id: z.string().regex(/^ex-\d{1,3}$/),
  label: z.string().max(40),
  fileName: z.string().max(200),
  mediaType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf", "text/plain"]),
  data: z.string().min(1).max(MAX_B64),
});

export const ExtractRequest = z
  .object({
    jurisdictionId: z.enum(["CA", "EW"]),
    exhibits: z.array(ExhibitFile).min(1).max(6),
  })
  .refine((r) => r.exhibits.reduce((n, e) => n + e.data.length, 0) <= MAX_B64, "Batch too large");

export const ExhibitText = z.object({
  id: z.string().regex(/^ex-\d{1,3}$/),
  label: z.string().max(40),
  title: z.string().max(300),
  transcript: z.string().max(60_000),
});

export const FactInput = z.object({
  id: z.string().max(40),
  exhibitId: z.string().max(20),
  date: z.string().nullable(),
  description: z.string().max(1000),
  quote: z.string().max(2000),
  category: z.enum(FACT_CATEGORIES),
  amount: z.number().nullable(),
});

export const AnalyzeRequest = z.object({
  jurisdictionId: z.enum(["CA", "EW"]),
  exhibits: z.array(ExhibitText).min(1).max(20),
  facts: z.array(FactInput).max(200),
  notes: z.string().max(4000).optional(),
});

export const CaseFileInput = z.object({
  summary: z.string().max(6000),
  elements: z.array(
    z.object({ elementId: z.string(), status: z.string(), gap: z.string().nullable() }),
  ),
  defenses: z.array(z.string().max(1000)).max(8),
  facts: z.array(FactInput).max(200),
  exhibits: z.array(ExhibitText).min(1).max(20),
  numbersText: z.string().max(3000),
});

export const TranscriptInput = z
  .array(
    z.object({
      speaker: z.enum(["judge", "landlord", "you"]),
      text: z.string().max(4000),
      exhibitId: z.string().max(20).optional(),
    }),
  )
  .max(60);

export const HearingRequest = z.object({
  jurisdictionId: z.enum(["CA", "EW"]),
  caseFile: CaseFileInput,
  transcript: TranscriptInput,
  language: z.string().max(40).default("English"),
});

export const DebriefRequest = z.object({
  jurisdictionId: z.enum(["CA", "EW"]),
  caseFile: CaseFileInput,
  transcript: TranscriptInput,
});

export type CaseFileInputT = z.infer<typeof CaseFileInput>;
export type TranscriptInputT = z.infer<typeof TranscriptInput>;
export { HearingTurnSchema };
