import { describe, expect, it } from "vitest";
import { calcCalifornia, calcEngland } from "../src/lib/calc";
import type { KeyNumbers, Deduction } from "../src/lib/schemas";

const base: KeyNumbers = {
  tenantName: "Maya",
  landlordName: "Harbor Point",
  depositAmount: 1800,
  depositPaidDate: "2025-08-25",
  amountReturned: 0,
  moveOutDate: "2026-08-31",
  forwardingAddressDate: "2026-08-31",
  statementReceivedDate: "2026-10-02",
  depositProtectedDate: null,
  prescribedInfoDate: null,
  tenancyEnded: true,
};

const deductions: Deduction[] = [
  { description: "Carpet replacement", amount: 950, receiptProvided: false, concern: "pre_existing", exhibitIds: [] },
  { description: "Repaint", amount: 400, receiptProvided: false, concern: "wear_and_tear", exhibitIds: [] },
  { description: "Cleaning", amount: 300, receiptProvided: false, concern: "undocumented", exhibitIds: [] },
];

describe("California § 1950.5", () => {
  it("computes the 21-calendar-day deadline from move-out", () => {
    const r = calcCalifornia(base, deductions, new Date("2026-11-27"));
    expect(r.deadline).toBe("2026-09-21");
  });

  it("flags a statement received after the deadline and claims everything withheld", () => {
    const r = calcCalifornia(base, deductions, new Date("2026-11-27"));
    expect(r.deadlineMissed).toBe(true);
    expect(r.baseClaim).toBe(1800);
    expect(r.penaltyMax).toBe(3600);
    expect(r.totalMax).toBe(5400);
  });

  it("limits the base claim to contested deductions when the deadline was met", () => {
    const n = { ...base, statementReceivedDate: "2026-09-15", amountReturned: 150 };
    const d = deductions.map((x, i) => (i === 2 ? { ...x, concern: "none" as const } : x));
    const r = calcCalifornia(n, d, new Date("2026-11-27"));
    expect(r.deadlineMissed).toBe(false);
    expect(r.baseClaim).toBe(1350);
  });

  it("treats a never-sent statement as missed once the deadline passes", () => {
    const n = { ...base, statementReceivedDate: null };
    expect(calcCalifornia(n, deductions, new Date("2026-09-20")).deadlineMissed).toBe(false);
    expect(calcCalifornia(n, deductions, new Date("2026-09-22")).deadlineMissed).toBe(true);
  });

  it("caps the total at the $12,500 small claims limit and warns", () => {
    const n = { ...base, depositAmount: 6000 };
    const r = calcCalifornia(n, [], new Date("2026-11-27"));
    expect(r.totalMax).toBe(12500);
    expect(r.warnings.join(" ")).toMatch(/12,500/);
  });

  it("notes undocumented deductions over $125", () => {
    const r = calcCalifornia(base, deductions, new Date("2026-11-27"));
    expect(r.lines.some((l) => l.provisionIds.includes("ca-1950.5-g2"))).toBe(true);
  });
});

describe("England — Housing Act 2004 ss. 213–214", () => {
  it("uses a 30-day period beginning with the date of receipt (last day = +29)", () => {
    const r = calcEngland({ ...base, depositPaidDate: "2026-05-01", depositProtectedDate: "2026-05-30", prescribedInfoDate: "2026-05-30" });
    expect(r.deadline).toBe("2026-05-30");
    expect(r.deadlineMissed).toBe(false);
    expect(r.penaltyMax).toBe(0);
  });

  it("awards 1×–3× when protection was a day late", () => {
    const r = calcEngland({ ...base, depositAmount: 1000, depositPaidDate: "2026-05-01", depositProtectedDate: "2026-05-31", prescribedInfoDate: "2026-05-31" });
    expect(r.deadlineMissed).toBe(true);
    expect(r.penaltyMin).toBe(1000);
    expect(r.penaltyMax).toBe(3000);
  });

  it("treats 'never' as a breach and unknown (null) as unknown", () => {
    const never = calcEngland({ ...base, depositAmount: 1000, depositPaidDate: "2026-05-01", depositProtectedDate: "never", prescribedInfoDate: null });
    expect(never.penaltyMax).toBe(3000);
    const unknown = calcEngland({ ...base, depositAmount: 1000, depositPaidDate: "2026-05-01", depositProtectedDate: null, prescribedInfoDate: null });
    expect(unknown.penaltyMax).toBe(0);
    expect(unknown.warnings.join(" ")).toMatch(/three government-backed schemes/);
  });
});
