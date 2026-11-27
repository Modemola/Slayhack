export interface Source {
  id: string;
  title: string;
  url: string;
  /** Honest note about what version of the text this is and its limits. */
  versionNote: string;
}

export interface Provision {
  /** Stable id the model must cite, e.g. "ca-1950.5-g1". */
  id: string;
  /** Human citation, e.g. "Cal. Civ. Code § 1950.5(g)(1)". */
  cite: string;
  sourceId: string;
  /** Verbatim text copied from the source. Never paraphrased. */
  text: string;
  /** "statute" = primary law; "guidance" = official court self-help guidance. */
  kind: "statute" | "guidance";
}

export interface Element {
  id: string;
  title: string;
  /** Plain-language description of what must be shown. */
  plain: string;
  /** What evidence typically proves it. */
  evidenceHints: string[];
  provisionIds: string[];
  /** Questions a judge commonly asks about this element. */
  judgeAngles: string[];
  /** Required for the core claim, or an alternative/extra theory. */
  role: "core" | "theory" | "enhancement" | "forum";
}

export interface LegalAidLink {
  name: string;
  url: string;
  note: string;
}

export interface Jurisdiction {
  id: "CA" | "EW";
  name: string;
  shortName: string;
  claimName: string;
  court: string;
  currency: "USD" | "GBP";
  sources: Source[];
  provisions: Provision[];
  elements: Element[];
  legalAid: LegalAidLink[];
  /** Plain-language summary shown on the case file. */
  overview: string;
}
