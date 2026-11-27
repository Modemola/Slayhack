"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/client/store";
import { getJurisdiction } from "@/lib/jurisdictions";
import { calculate, money } from "@/lib/calc";
import type { KeyNumbers } from "@/lib/schemas";
import { CitationChip, GroundedText, GroundingBadge } from "./Grounded";
import { LegalAidCallout } from "./LegalAid";

const STATUS_STYLE: Record<string, { label: string; cls: string; icon: string }> = {
  proven: { label: "Proven", cls: "bg-ok-soft text-ok", icon: "✓" },
  weak: { label: "Weak", cls: "bg-warn-soft text-warn", icon: "!" },
  missing: { label: "Missing", cls: "bg-bad-soft text-bad", icon: "✕" },
  not_applicable: { label: "N/A", cls: "bg-paper-2 text-muted", icon: "–" },
};

export function CaseFileStep() {
  const { state, update } = useStore();
  const j = getJurisdiction(state.jurisdictionId);
  const a = state.analysis;
  const [showBlocked, setShowBlocked] = useState(true);
  const n = state.numbers;

  const calc = useMemo(
    () => (n ? calculate(state.jurisdictionId, n, state.deductions) : null),
    [n, state.deductions, state.jurisdictionId],
  );

  if (!a || !n || !calc) return null;

  const scored = a.elements.filter((e) => e.status !== "not_applicable");
  const strength = scored.length
    ? Math.round((scored.reduce((s, e) => s + (e.status === "proven" ? 1 : e.status === "weak" ? 0.5 : 0), 0) / scored.length) * 100)
    : 0;

  const setNum = (k: keyof KeyNumbers, v: string | number | null) =>
    update((s) => ({ numbers: s.numbers ? { ...s.numbers, [k]: v } : s.numbers }));

  const timeline = state.facts
    .filter((f) => f.state === "confirmed")
    .sort((x, y) => (x.date ?? "9999").localeCompare(y.date ?? "9999"));

  const dateFields: { k: keyof KeyNumbers; label: string }[] =
    state.jurisdictionId === "CA"
      ? [
          { k: "moveOutDate", label: "You moved out" },
          { k: "forwardingAddressDate", label: "Forwarding address given" },
          { k: "statementReceivedDate", label: "Statement / refund received (blank = never)" },
        ]
      : [
          { k: "depositPaidDate", label: "Landlord received deposit" },
          { k: "depositProtectedDate", label: "Deposit protected (blank = unknown)" },
          { k: "prescribedInfoDate", label: "Prescribed info given (blank = unknown)" },
        ];

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brass">{j.claimName} · {j.name}</p>
            <h2 className="mt-1 font-serif text-2xl font-bold">{a.caseTitle}</h2>
          </div>
          <div className="flex flex-col items-end gap-2">
            <GroundingBadge report={state.analysisGrounding} />
            <label className="flex items-center gap-2 text-xs text-muted">
              <input type="checkbox" checked={showBlocked} onChange={(e) => setShowBlocked(e.target.checked)} />
              Show blocked statements
            </label>
          </div>
        </div>
        <p className="mt-4 leading-relaxed text-ink-2">
          <GroundedText segments={a.summary} showBlocked={showBlocked} />
        </p>
      </section>

      {a.scopeFlags.length > 0 && (
        <LegalAidCallout jurisdictionId={state.jurisdictionId} reasons={a.scopeFlags.map((f) => f.detail)} />
      )}

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* Elements */}
        <section className="card p-6">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-serif text-xl font-bold">What you need to prove</h3>
            <div className="w-40" aria-label={`Case strength ${strength}%`}>
              <div className="flex justify-between text-xs font-semibold text-muted">
                <span>Case strength</span>
                <span>{strength}%</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-paper-2">
                <div
                  className={`h-full rounded-full ${strength >= 70 ? "bg-ok" : strength >= 40 ? "bg-[#c08a1e]" : "bg-bad"}`}
                  style={{ width: `${strength}%` }}
                />
              </div>
            </div>
          </div>
          <ul className="mt-4 space-y-3">
            {j.elements.map((el) => {
              const r = a.elements.find((e) => e.elementId === el.id);
              const st = STATUS_STYLE[r?.status ?? "missing"];
              return (
                <li key={el.id} className="rounded-xl border border-line p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{el.title}</p>
                      <p className="-ml-1 text-xs text-muted">
                        {el.provisionIds.map((pid) => (
                          <CitationChip key={pid} cite={{ kind: "law", ref: pid, quote: "", ok: true }} index={0} />
                        ))}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${st.cls}`}>
                      {st.icon} {st.label}
                    </span>
                  </div>
                  {r && r.analysis.length > 0 && (
                    <p className="mt-2 text-sm leading-relaxed text-ink-2">
                      <GroundedText segments={r.analysis} showBlocked={showBlocked} />
                    </p>
                  )}
                  {r?.gap && (r.status === "weak" || r.status === "missing") && (
                    <p className="mt-2 rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">
                      <strong>Gap:</strong> {r.gap}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {/* Money + key dates */}
        <div className="space-y-6">
          <section className="card p-6">
            <h3 className="font-serif text-xl font-bold">The numbers</h3>
            <p className="mt-1 text-xs text-muted">Calculated by code from the dates and amounts below — never by the AI. Edit anything that&apos;s wrong.</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-muted">
                Deposit
                <input
                  type="number"
                  min={0}
                  className="field mt-1"
                  value={n.depositAmount ?? ""}
                  onChange={(e) => setNum("depositAmount", e.target.value === "" ? null : Number(e.target.value))}
                />
              </label>
              <label className="text-xs font-semibold text-muted">
                Returned to you
                <input
                  type="number"
                  min={0}
                  className="field mt-1"
                  value={n.amountReturned ?? ""}
                  onChange={(e) => setNum("amountReturned", e.target.value === "" ? null : Number(e.target.value))}
                />
              </label>
              {dateFields.map((f) => (
                <label key={f.k} className="col-span-2 text-xs font-semibold text-muted sm:col-span-1">
                  {f.label}
                  <input
                    type="date"
                    className="field mt-1"
                    value={/^\d{4}-\d{2}-\d{2}$/.test(String(n[f.k] ?? "")) ? String(n[f.k]) : ""}
                    onChange={(e) => setNum(f.k, e.target.value || null)}
                  />
                </label>
              ))}
            </div>

            <dl className="mt-5 divide-y divide-line text-sm">
              {calc.lines.map((l, i) => (
                <div key={i} className="flex items-start justify-between gap-3 py-2">
                  <dt className="text-ink-2">
                    {l.label}
                    {l.note && <span className={`block text-xs ${/MISSED|No —/.test(l.note) ? "font-bold text-bad" : "text-muted"}`}>{l.note}</span>}
                    {l.provisionIds.map((pid) => (
                      <CitationChip key={pid} cite={{ kind: "law", ref: pid, quote: "", ok: true }} index={0} />
                    ))}
                  </dt>
                  <dd className={`shrink-0 font-semibold ${l.kind === "penalty" ? "text-brass" : ""}`}>
                    {l.amount != null ? money(l.amount, calc.currency) : ""}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 rounded-xl bg-navy p-4 text-white">
              <p className="text-xs uppercase tracking-widest text-[#e8d3a8]">You can ask the court for</p>
              <p className="mt-1 font-serif text-2xl font-bold">
                {money(calc.baseClaim, calc.currency)}
                {calc.penaltyMax > 0 && (
                  <span className="text-base font-normal text-[#e8d3a8]">
                    {" "}+ up to {money(calc.penaltyMax, calc.currency)} penalty
                  </span>
                )}
              </p>
              <p className="mt-1 text-xs text-white/70">Penalties are at the judge&apos;s discretion. Not a prediction.</p>
            </div>
            {calc.warnings.map((w, i) => (
              <p key={i} className="mt-2 rounded-lg bg-warn-soft px-3 py-2 text-xs text-warn">
                ⚠ {w}
              </p>
            ))}
          </section>

          {state.deductions.length > 0 && (
            <section className="card p-6">
              <h3 className="font-serif text-xl font-bold">Landlord&apos;s deductions</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {state.deductions.map((d, i) => (
                  <li key={i} className="flex items-start justify-between gap-3 rounded-lg border border-line p-3">
                    <div>
                      <p className="font-semibold">{d.description}</p>
                      <p className="text-xs text-muted">
                        {d.receiptProvided === false ? "No receipt provided" : d.receiptProvided ? "Receipt provided" : "Receipt unknown"}
                        {d.concern !== "none" && <span className="ml-1 font-semibold text-warn">· {d.concern.replace(/_/g, " ")}</span>}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold">{money(d.amount, calc.currency)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h3 className="font-serif text-xl font-bold">Timeline</h3>
          <ol className="relative mt-4 border-l-2 border-line pl-5">
            {timeline.map((f) => {
              const ex = state.exhibits.find((e) => e.id === f.exhibitId);
              return (
                <li key={f.id} className="mb-4">
                  <span className="absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-brass" aria-hidden />
                  <p className="text-xs font-bold text-brass">{f.date ?? "Undated"}</p>
                  <p className="text-sm">
                    {f.description}
                    <CitationChip cite={{ kind: "exhibit", ref: f.exhibitId, quote: f.quote, ok: f.quoteVerified }} index={0} />
                  </p>
                  {!ex && <p className="text-xs text-bad">Exhibit removed</p>}
                </li>
              );
            })}
          </ol>
        </section>

        <section className="card p-6">
          <h3 className="font-serif text-xl font-bold">What the landlord will probably say</h3>
          <ul className="mt-4 space-y-4">
            {a.landlordDefenses.map((d, i) => (
              <li key={i}>
                <p className="font-semibold">“{d.defense}”</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-2">
                  <span className="font-semibold text-ink">Your answer: </span>
                  <GroundedText segments={d.response} showBlocked={showBlocked} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="font-serif text-xl font-bold">Ready to practice?</p>
          <p className="text-sm text-ink-2">
            A judge and the landlord will question you, focusing on your weak spots. Speak out loud or type.
          </p>
        </div>
        <button type="button" className="btn btn-brass" onClick={() => update({ step: "hearing" })}>
          Enter the practice courtroom →
        </button>
      </div>
    </div>
  );
}
