import { describe, expect, it } from "vitest";
import { checkSegment, quoteFound, summarize } from "../src/lib/grounding";
import { CA } from "../src/lib/jurisdictions/ca";
import { EW } from "../src/lib/jurisdictions/ew";

const ctx = {
  provisions: new Map(CA.provisions.map((p) => [p.id, { text: p.text }])),
  exhibits: new Map([
    ["ex-1", { transcript: "Hi Dana — I've moved out today and dropped the keys in the office box. My new address is 4417 Alder St, Apt 2, Oakland CA 94609." }],
  ]),
};

describe("quoteFound", () => {
  it("matches verbatim statute text regardless of case and punctuation", () => {
    expect(quoteFound("No later than 21 calendar days after the tenant has vacated the premises", CA.provisions.find((p) => p.id === "ca-1950.5-g1")!.text)).toBe(true);
  });
  it("tolerates OCR noise in exhibits", () => {
    expect(quoteFound("my new address is 4417 Alder St Apt 2 Oakland", ctx.exhibits.get("ex-1")!.transcript)).toBe(true);
  });
  it("rejects paraphrases", () => {
    expect(quoteFound("landlords have three weeks to give the money back", CA.provisions.find((p) => p.id === "ca-1950.5-g1")!.text)).toBe(false);
  });
});

describe("No citation, no claim", () => {
  it("verifies a correctly cited legal sentence", () => {
    const r = checkSegment(
      {
        text: "The landlord had 21 calendar days after move-out to send an itemized statement.",
        assertion: true,
        cites: [{ kind: "law", ref: "ca-1950.5-g1", quote: "No later than 21 calendar days after the tenant has vacated the premises" }],
      },
      ctx,
    );
    expect(r.status).toBe("verified");
  });

  it("blocks a hallucinated rule with an invented quote", () => {
    const r = checkSegment(
      {
        text: "The landlord owes you triple damages automatically.",
        assertion: true,
        cites: [{ kind: "law", ref: "ca-1950.5-l", quote: "the tenant shall automatically receive triple damages" }],
      },
      ctx,
    );
    expect(r.status).toBe("blocked");
    expect(r.cites[0].ok).toBe(false);
  });

  it("blocks citations to provisions that do not exist", () => {
    const r = checkSegment(
      { text: "Section 1950.9 requires interest on deposits.", assertion: true, cites: [{ kind: "law", ref: "ca-1950.9", quote: "" }] },
      ctx,
    );
    expect(r.status).toBe("blocked");
  });

  it("does not let the model dodge by marking a legal sentence non-assertive", () => {
    const r = checkSegment({ text: "You are entitled to $3,600 in penalties.", assertion: false, cites: [] }, ctx);
    expect(r.status).toBe("blocked");
  });

  it("leaves connective sentences alone", () => {
    const r = checkSegment({ text: "Here is how the pieces fit together.", assertion: false, cites: [] }, ctx);
    expect(r.status).toBe("plain");
  });

  it("verifies exhibit quotes and rejects quotes not in the exhibit", () => {
    const good = checkSegment(
      { text: "You gave a forwarding address on move-out day.", assertion: true, cites: [{ kind: "exhibit", ref: "ex-1", quote: "My new address is 4417 Alder St" }] },
      ctx,
    );
    const bad = checkSegment(
      { text: "You gave a forwarding address in July.", assertion: true, cites: [{ kind: "exhibit", ref: "ex-1", quote: "sent my address in July" }] },
      ctx,
    );
    expect(good.status).toBe("verified");
    expect(bad.status).toBe("blocked");
  });

  it("summarizes a grounding report", () => {
    const a = checkSegment({ text: "Plain.", assertion: false, cites: [] }, ctx);
    const b = checkSegment({ text: "You are owed $5,400.", assertion: true, cites: [] }, ctx);
    expect(summarize([[a, b]])).toEqual({ checked: 1, verified: 0, blocked: 1, badCites: 0 });
  });
});

describe("Law packs are internally consistent", () => {
  for (const j of [CA, EW]) {
    it(`${j.id}: every element cites existing provisions`, () => {
      const ids = new Set(j.provisions.map((p) => p.id));
      for (const e of j.elements) for (const pid of e.provisionIds) expect(ids.has(pid)).toBe(true);
    });
    it(`${j.id}: every provision cites an existing source`, () => {
      const ids = new Set(j.sources.map((s) => s.id));
      for (const p of j.provisions) expect(ids.has(p.sourceId)).toBe(true);
    });
  }
});
