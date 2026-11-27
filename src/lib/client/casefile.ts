import type { AppState } from "./types";
import { calculate, money } from "../calc";

/** Compact, server-validated case file sent with hearing and debrief requests. */
export function buildCaseFile(state: AppState) {
  const a = state.analysis!;
  const n = state.numbers!;
  const calc = calculate(state.jurisdictionId, n, state.deductions);
  const numbersText = [
    `Tenant: ${n.tenantName ?? "unknown"}; Landlord: ${n.landlordName ?? "unknown"}`,
    `Deposit: ${n.depositAmount ?? "unknown"}; Returned: ${n.amountReturned ?? 0}`,
    `Move-out: ${n.moveOutDate ?? "unknown"}; Forwarding address given: ${n.forwardingAddressDate ?? "unknown"}; Statement received: ${n.statementReceivedDate ?? "never/unknown"}`,
    state.jurisdictionId === "EW"
      ? `Deposit received: ${n.depositPaidDate ?? "unknown"}; Protected: ${n.depositProtectedDate ?? "unknown"}; Prescribed info: ${n.prescribedInfoDate ?? "unknown"}`
      : "",
    `Deductions: ${state.deductions.map((d) => `${d.description} ${d.amount} (receipt: ${d.receiptProvided ?? "unknown"}, concern: ${d.concern})`).join("; ") || "none"}`,
    `Software-computed: deadline ${calc.deadline ?? "unknown"} (${calc.deadlineMissed === null ? "unknown" : calc.deadlineMissed ? "missed" : "met"}); base claim ${money(calc.baseClaim, calc.currency)}; maximum penalty ${money(calc.penaltyMax, calc.currency)}.`,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    summary: a.summary.filter((s) => s.status !== "blocked").map((s) => s.text).join(" "),
    elements: a.elements.map((e) => ({ elementId: e.elementId, status: e.status, gap: e.gap })),
    defenses: a.landlordDefenses.map((d) => d.defense).slice(0, 8),
    facts: state.facts
      .filter((f) => f.state === "confirmed")
      .map((f) => ({
        id: f.id,
        exhibitId: f.exhibitId,
        date: f.date,
        description: f.description,
        quote: f.quote,
        category: f.category,
        amount: f.amount,
      })),
    exhibits: state.exhibits
      .filter((e) => e.extraction)
      .map((e) => ({ id: e.id, label: e.label, title: e.extraction!.title, transcript: e.extraction!.transcript })),
    numbersText,
  };
}

export function transcriptPayload(state: AppState) {
  return state.transcript.map((l) => ({ speaker: l.speaker, text: l.text, ...(l.exhibitId ? { exhibitId: l.exhibitId } : {}) }));
}
