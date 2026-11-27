import { describe, expect, it } from "vitest";
import { nextSpeaker, MAX_AI_TURNS } from "../src/lib/hearingPlan";

type S = "judge" | "landlord" | "you";
const t = (...s: S[]) => s.map((speaker) => ({ speaker }));

describe("hearing orchestration", () => {
  it("judge opens", () => {
    expect(nextSpeaker([]).speaker).toBe("judge");
  });
  it("landlord interjects after the tenant answers the judge at the right cadence", () => {
    expect(nextSpeaker(t("judge", "you", "judge", "you")).speaker).toBe("landlord");
  });
  it("judge follows up after the landlord speaks", () => {
    const p = nextSpeaker(t("judge", "you", "judge", "you", "landlord", "you"));
    expect(p.speaker).toBe("judge");
    expect(p.instruction).toMatch(/respond to the landlord/);
  });
  it("landlord speaks at most 3 times", () => {
    const seq: S[] = [];
    for (let i = 0; i < 40; i++) {
      const p = nextSpeaker(seq.map((speaker) => ({ speaker })));
      if (p.closing) break;
      seq.push(p.speaker, "you");
    }
    expect(seq.filter((s) => s === "landlord").length).toBeLessThanOrEqual(3);
  });
  it("judge closes at the turn limit", () => {
    const seq: S[] = [];
    for (let i = 0; i < MAX_AI_TURNS - 1; i++) seq.push("judge", "you");
    const p = nextSpeaker(seq.map((speaker) => ({ speaker })));
    expect(p.closing).toBe(true);
    expect(p.speaker).toBe("judge");
  });
});
