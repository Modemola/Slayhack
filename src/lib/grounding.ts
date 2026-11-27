import type { Cite, CiteCheck, Segment, SegmentCheck } from "./schemas";

/**
 * "No citation, no claim."
 *
 * Deterministic verification of AI output — no model call involved:
 *  - a law citation must reference a real provision in the jurisdiction pack, and
 *    any quote must appear (after normalisation) in that provision's verbatim text;
 *  - an exhibit citation must reference a real exhibit, and its quote must appear
 *    in that exhibit's transcript (fuzzy-matched to tolerate OCR whitespace/case);
 *  - a sentence that asserts a fact or rule with no surviving citation is BLOCKED.
 */

export interface GroundingContext {
  provisions: Map<string, { text: string }>;
  exhibits: Map<string, { transcript: string }>;
}

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[‘’“”"'`]/g, "")
    .replace(/[–—-]/g, " ")
    .replace(/[^\p{L}\p{N}$£%.,§() ]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(s: string): string[] {
  return normalize(s)
    .replace(/[.,()]/g, " ")
    .split(" ")
    .filter(Boolean);
}

/**
 * True if `quote` appears in `source`: exact normalised substring, or — to tolerate
 * OCR noise — at least 85% of the quote's tokens appear in order within a window of
 * the source of similar length.
 */
export function quoteFound(quote: string, source: string): boolean {
  const q = normalize(quote);
  if (!q) return false;
  const s = normalize(source);
  if (s.includes(q)) return true;

  const qt = tokens(quote);
  const st = tokens(source);
  if (qt.length < 3) return false;
  const window = Math.ceil(qt.length * 1.3);
  for (let start = 0; start < st.length; start++) {
    if (st[start] !== qt[0] && st[start] !== qt[1]) continue;
    let qi = 0;
    for (let si = start; si < Math.min(st.length, start + window) && qi < qt.length; si++) {
      if (st[si] === qt[qi]) qi++;
    }
    if (qi / qt.length >= 0.85) return true;
  }
  return false;
}

const ASSERTIVE = /(\d|\$|£|§|\bdays?\b|\blaw\b|\bmust\b|\brequired?\b|\bentitled\b|\bpenalt|\bcourt\b|\bstatute\b|\bsection\b|\blandlord (did|didn't|did not|never|failed|sent|kept)\b)/i;

/** A model may label a legal/factual sentence as non-assertive; don't let it dodge the check. */
export function looksAssertive(text: string): boolean {
  return ASSERTIVE.test(text);
}

export function checkCite(c: Cite, ctx: GroundingContext): CiteCheck {
  if (c.kind === "law") {
    const p = ctx.provisions.get(c.ref);
    if (!p) return { ...c, ok: false, reason: "No such provision in the law pack" };
    if (c.quote.trim() && !quoteFound(c.quote, p.text))
      return { ...c, ok: false, reason: "Quote does not match the statute text" };
    return { ...c, ok: true };
  }
  const ex = ctx.exhibits.get(c.ref);
  if (!ex) return { ...c, ok: false, reason: "No such exhibit" };
  if (!c.quote.trim()) return { ...c, ok: false, reason: "Exhibit citation has no quote" };
  if (!quoteFound(c.quote, ex.transcript))
    return { ...c, ok: false, reason: "Quote not found in the exhibit" };
  return { ...c, ok: true };
}

export function checkSegment(seg: Segment, ctx: GroundingContext): SegmentCheck {
  const cites = seg.cites.map((c) => checkCite(c, ctx));
  const assertion = seg.assertion || looksAssertive(seg.text);
  if (!assertion) return { text: seg.text, assertion, status: "plain", cites };
  const status = cites.some((c) => c.ok) ? "verified" : "blocked";
  return { text: seg.text, assertion, status, cites };
}

export function checkSegments(segs: Segment[], ctx: GroundingContext): SegmentCheck[] {
  return segs.map((s) => checkSegment(s, ctx));
}

export interface GroundingReport {
  checked: number;
  verified: number;
  blocked: number;
  badCites: number;
}

export function summarize(groups: SegmentCheck[][]): GroundingReport {
  const all = groups.flat();
  const asserted = all.filter((s) => s.status !== "plain");
  return {
    checked: asserted.length,
    verified: asserted.filter((s) => s.status === "verified").length,
    blocked: asserted.filter((s) => s.status === "blocked").length,
    badCites: all.reduce((n, s) => n + s.cites.filter((c) => !c.ok).length, 0),
  };
}
