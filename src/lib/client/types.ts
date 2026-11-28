import type {
  Analysis,
  Debrief,
  Deduction,
  Exhibit,
  Fact,
  KeyNumbers,
  SegmentCheck,
  TranscriptLine,
} from "../schemas";
import type { GroundingReport } from "../grounding";

export type Step = "start" | "evidence" | "case" | "hearing" | "debrief";

export type CheckedAnalysis = Omit<Analysis, "summary" | "elements" | "landlordDefenses"> & {
  summary: SegmentCheck[];
  elements: (Omit<Analysis["elements"][number], "analysis"> & { analysis: SegmentCheck[] })[];
  landlordDefenses: { defense: string; response: SegmentCheck[] }[];
};

export type CheckedDebrief = Omit<Debrief, "improvements" | "nextSteps"> & {
  improvements: (Omit<Debrief["improvements"][number], "betterAnswer"> & { betterAnswer: SegmentCheck[] })[];
  nextSteps: SegmentCheck[];
};

export interface Triage {
  eviction: boolean;
  discrimination: boolean;
  safety: boolean;
  injury: boolean;
}

export interface Language {
  code: string; // BCP-47 for speech, e.g. "en-US"
  name: string; // shown to the model, e.g. "English"
}

export const LANGUAGES: Language[] = [
  { code: "en-US", name: "English" },
  { code: "es-US", name: "Spanish" },
  { code: "zh-CN", name: "Mandarin Chinese" },
  { code: "vi-VN", name: "Vietnamese" },
  { code: "tl-PH", name: "Tagalog" },
  { code: "ko-KR", name: "Korean" },
  { code: "fr-FR", name: "French" },
  { code: "pt-BR", name: "Portuguese" },
  { code: "hi-IN", name: "Hindi" },
  { code: "ar-SA", name: "Arabic" },
  { code: "yo-NG", name: "Yoruba" },
];

export interface AppState {
  step: Step;
  jurisdictionId: "CA" | "EW";
  language: Language;
  triage: Triage;
  exhibits: Exhibit[];
  facts: Fact[];
  notes: string;
  analysis: CheckedAnalysis | null;
  analysisGrounding: GroundingReport | null;
  numbers: KeyNumbers | null;
  deductions: Deduction[];
  transcript: TranscriptLine[];
  hearingClosed: boolean;
  debrief: CheckedDebrief | null;
  debriefGrounding: GroundingReport | null;
  isSample: boolean;
  /** Set when viewing a recorded (pre-run) sample session: no live AI calls. */
  recording: { recordedAt: string; providerLabel: string; models: string } | null;
}

export const initialState: AppState = {
  step: "start",
  jurisdictionId: "CA",
  language: LANGUAGES[0],
  triage: { eviction: false, discrimination: false, safety: false, injury: false },
  exhibits: [],
  facts: [],
  notes: "",
  analysis: null,
  analysisGrounding: null,
  numbers: null,
  deductions: [],
  transcript: [],
  hearingClosed: false,
  debrief: null,
  debriefGrounding: null,
  isSample: false,
  recording: null,
};
