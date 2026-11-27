import type { Deduction, KeyNumbers } from "./schemas";

/**
 * Deterministic money and deadline math. The AI never computes amounts or
 * deadlines: it only extracts the inputs, which the user confirms and can edit.
 */

export interface CalcLine {
  label: string;
  amount: number | null;
  note?: string;
  provisionIds: string[];
  kind: "base" | "penalty" | "info" | "warning";
}

export interface CalcResult {
  currency: "USD" | "GBP";
  lines: CalcLine[];
  /** Amount the tenant can claim with certainty if the elements are proven. */
  baseClaim: number;
  penaltyMin: number;
  penaltyMax: number;
  totalMax: number;
  deadline: string | null;
  deadlineMissed: boolean | null;
  warnings: string[];
}

const DAY = 86_400_000;

export function parseISO(d: string | null | undefined): Date | null {
  if (!d) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d);
  if (!m) return null;
  const dt = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return Number.isNaN(dt.getTime()) ? null : dt;
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * DAY);
}

export function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** California Civil Code § 1950.5 */
export function calcCalifornia(
  n: KeyNumbers,
  deductions: Deduction[],
  today: Date = new Date(),
): CalcResult {
  const lines: CalcLine[] = [];
  const warnings: string[] = [];
  const deposit = n.depositAmount ?? 0;
  const returned = n.amountReturned ?? 0;
  const withheld = Math.max(0, round2(deposit - returned));

  const moveOut = parseISO(n.moveOutDate);
  const deadline = moveOut ? addDays(moveOut, 21) : null;
  const stmt = parseISO(n.statementReceivedDate);

  let deadlineMissed: boolean | null = null;
  if (deadline) {
    if (stmt) deadlineMissed = stmt.getTime() > deadline.getTime();
    else deadlineMissed = today.getTime() > deadline.getTime();
  }

  if (!n.depositAmount) warnings.push("Deposit amount not confirmed yet.");
  if (!moveOut) warnings.push("Move-out date not confirmed — the 21-day deadline can't be computed.");

  lines.push({ label: "Security deposit paid", amount: deposit, provisionIds: ["ca-1950.5-o"], kind: "info" });
  lines.push({ label: "Amount returned to you", amount: returned, provisionIds: [], kind: "info" });

  if (deadline) {
    lines.push({
      label: `Landlord's deadline (move-out + 21 calendar days)`,
      amount: null,
      note: `${iso(deadline)}${deadlineMissed === null ? "" : deadlineMissed ? " — MISSED" : " — met"}`,
      provisionIds: ["ca-1950.5-g1"],
      kind: "info",
    });
  }

  const repairCleaning = deductions.reduce((s, d) => s + d.amount, 0);
  const contested = deductions
    .filter((d) => d.concern !== "none")
    .reduce((s, d) => s + d.amount, 0);
  const undocumented = repairCleaning > 125 && deductions.some((d) => d.receiptProvided === false);

  // If the statement was late or never sent, the whole withheld amount is in play.
  // Otherwise the claim is the contested deductions (capped at what was withheld).
  const base = deadlineMissed || deductions.length === 0 ? withheld : Math.min(withheld, round2(contested));
  lines.push({
    label: deadlineMissed ? "Withheld after a missed deadline (claim all of it)" : "Contested deductions",
    amount: base,
    provisionIds: deadlineMissed ? ["ca-1950.5-g1"] : ["ca-1950.5-e", "ca-1950.5-b"],
    kind: "base",
  });

  if (undocumented) {
    lines.push({
      label: "Deductions over $125 without receipts/invoices",
      amount: null,
      note: "Landlord must document repair/cleaning charges over $125",
      provisionIds: ["ca-1950.5-g2", "ca-1950.5-g4"],
      kind: "info",
    });
  }

  const penaltyMax = round2(2 * deposit);
  lines.push({
    label: "Bad-faith statutory damages (court's discretion)",
    amount: penaltyMax,
    note: "Up to twice the deposit, only if the court finds bad faith",
    provisionIds: ["ca-1950.5-l"],
    kind: "penalty",
  });

  const totalMax = round2(base + penaltyMax);
  const limit = 12_500;
  if (base > limit) warnings.push(`Your base claim exceeds the $${limit.toLocaleString()} small claims limit for individuals.`);
  else if (totalMax > limit)
    warnings.push(`Base + maximum penalty exceeds the $${limit.toLocaleString()} small claims limit — you may need to cap your claim at $${limit.toLocaleString()}.`);

  return {
    currency: "USD",
    lines,
    baseClaim: base,
    penaltyMin: 0,
    penaltyMax,
    totalMax: Math.min(totalMax, limit),
    deadline: deadline ? iso(deadline) : null,
    deadlineMissed,
    warnings,
  };
}

/** Housing Act 2004 ss. 213–214 (England). "Period of 30 days beginning with" the receipt date → last day = receipt + 29. */
export function calcEngland(n: KeyNumbers): CalcResult {
  const lines: CalcLine[] = [];
  const warnings: string[] = [];
  const deposit = n.depositAmount ?? 0;
  const paid = parseISO(n.depositPaidDate);
  const deadline = paid ? addDays(paid, 29) : null;

  const protectedOn = parseISO(n.depositProtectedDate);
  const infoOn = parseISO(n.prescribedInfoDate);

  let protectionBreach: boolean | null = null;
  let infoBreach: boolean | null = null;
  if (deadline) {
    protectionBreach = protectedOn ? protectedOn.getTime() > deadline.getTime() : n.depositProtectedDate === "never" ? true : null;
    infoBreach = infoOn ? infoOn.getTime() > deadline.getTime() : n.prescribedInfoDate === "never" ? true : null;
  }
  const breach = protectionBreach === true || infoBreach === true;

  if (!n.depositAmount) warnings.push("Deposit amount not confirmed yet.");
  if (paid && (protectionBreach === null || infoBreach === null))
    warnings.push("Confirm whether (and when) the deposit was protected and the prescribed information given — check all three government-backed schemes.");
  if (!paid) warnings.push("Date the landlord received the deposit is not confirmed — the 30-day window can't be computed.");

  lines.push({ label: "Deposit paid", amount: deposit, provisionIds: ["uk-213-1"], kind: "info" });
  if (deadline)
    lines.push({
      label: "Protection + prescribed information deadline (30 days beginning with receipt)",
      amount: null,
      note: iso(deadline),
      provisionIds: ["uk-213-3", "uk-213-6"],
      kind: "info",
    });
  if (protectionBreach !== null)
    lines.push({
      label: "Deposit protected in time?",
      amount: null,
      note: protectionBreach ? "No — breach of s. 213(3)" : "Yes",
      provisionIds: ["uk-213-3"],
      kind: "info",
    });
  if (infoBreach !== null)
    lines.push({
      label: "Prescribed information given in time?",
      amount: null,
      note: infoBreach ? "No — breach of s. 213(6)" : "Yes",
      provisionIds: ["uk-213-6"],
      kind: "info",
    });

  const returned = n.amountReturned ?? 0;
  const outstanding = Math.max(0, round2(deposit - returned));
  lines.push({
    label: "Deposit still held (court may order repayment)",
    amount: outstanding,
    provisionIds: ["uk-214-3A"],
    kind: "base",
  });

  const penaltyMin = breach ? deposit : 0;
  const penaltyMax = breach ? round2(3 * deposit) : 0;
  lines.push({
    label: breach ? "Statutory award (court MUST order 1×–3× the deposit)" : "Statutory award (needs a breach)",
    amount: penaltyMax,
    note: breach ? `Between ${penaltyMin.toFixed(2)} and ${penaltyMax.toFixed(2)}` : "No breach established yet",
    provisionIds: ["uk-214-4"],
    kind: "penalty",
  });

  return {
    currency: "GBP",
    lines,
    baseClaim: outstanding,
    penaltyMin,
    penaltyMax,
    totalMax: round2(outstanding + penaltyMax),
    deadline: deadline ? iso(deadline) : null,
    deadlineMissed: breach ? true : protectionBreach === false && infoBreach === false ? false : null,
    warnings,
  };
}

export function calculate(jurisdictionId: "CA" | "EW", n: KeyNumbers, deductions: Deduction[], today?: Date): CalcResult {
  return jurisdictionId === "CA" ? calcCalifornia(n, deductions, today) : calcEngland(n);
}

export function money(amount: number, currency: "USD" | "GBP"): string {
  return new Intl.NumberFormat(currency === "USD" ? "en-US" : "en-GB", { style: "currency", currency }).format(amount);
}
