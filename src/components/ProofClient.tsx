"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { checkSegment, type GroundingContext } from "@/lib/grounding";
import { calcCalifornia, calcEngland, money } from "@/lib/calc";
import { CA } from "@/lib/jurisdictions/ca";
import { EW } from "@/lib/jurisdictions/ew";
import type { Segment, SegmentCheck } from "@/lib/schemas";
import { Logo } from "./Logo";

/**
 * Everything on this page runs the SAME code the app uses, in the browser,
 * with no AI call. Judges can edit the inputs and watch the checks react.
 */

const SAMPLE_EXHIBIT =
  "Mon, Aug 31, 2026 · 4:12 PM\nHi Dana — I've moved out today and dropped both keys in the office drop box. My new address for the deposit is 4417 Alder St, Apt 2, Oakland CA 94609.";

const CASES: { label: string; expect: "verified" | "blocked"; seg: Segment }[] = [
  {
    label: "Correct rule, exact statute quote",
    expect: "verified",
    seg: {
      text: "The landlord had 21 calendar days after move-out to send an itemized statement.",
      assertion: true,
      cites: [{ kind: "law", ref: "ca-1950.5-g1", quote: "No later than 21 calendar days after the tenant has vacated the premises" }],
    },
  },
  {
    label: "Hallucinated rule with an invented quote",
    expect: "blocked",
    seg: {
      text: "You will automatically receive triple damages.",
      assertion: true,
      cites: [{ kind: "law", ref: "ca-1950.5-l", quote: "the tenant shall automatically receive triple damages" }],
    },
  },
  {
    label: "Citation to a section that doesn't exist",
    expect: "blocked",
    seg: { text: "Section 1950.9 requires landlords to pay interest.", assertion: true, cites: [{ kind: "law", ref: "ca-1950.9", quote: "" }] },
  },
  {
    label: "Fact quoted from the user's own evidence",
    expect: "verified",
    seg: {
      text: "The tenant gave a forwarding address on move-out day.",
      assertion: true,
      cites: [{ kind: "exhibit", ref: "ex-4", quote: "My new address for the deposit is 4417 Alder St" }],
    },
  },
  {
    label: "Model tries to dodge the check (marks a money claim as non-factual)",
    expect: "blocked",
    seg: { text: "You are entitled to $3,600 in penalties.", assertion: false, cites: [] },
  },
];

function Verdict({ r }: { r: SegmentCheck }) {
  if (r.status === "verified") return <span className="rounded-full bg-ok-soft px-2.5 py-0.5 text-xs font-bold text-ok">✓ VERIFIED</span>;
  if (r.status === "blocked") return <span className="rounded-full bg-bad-soft px-2.5 py-0.5 text-xs font-bold text-bad">⛔ BLOCKED</span>;
  return <span className="rounded-full bg-paper-2 px-2.5 py-0.5 text-xs font-bold text-muted">PLAIN</span>;
}

export function ProofClient() {
  const ctx: GroundingContext = useMemo(
    () => ({
      provisions: new Map([...CA.provisions, ...EW.provisions].map((p) => [p.id, { text: p.text }])),
      exhibits: new Map([["ex-4", { transcript: SAMPLE_EXHIBIT }]]),
    }),
    [],
  );

  const results = CASES.map((c) => ({ ...c, r: checkSegment(c.seg, ctx) }));
  const passed = results.filter((x) => x.r.status === x.expect).length;

  // Interactive: try your own quote
  const [ref, setRef] = useState("ca-1950.5-g1");
  const [quote, setQuote] = useState("shall return any remaining portion of the security to the tenant");
  const mine = checkSegment({ text: "Your sentence", assertion: true, cites: [{ kind: "law", ref, quote }] }, ctx);

  // Interactive: deadline math
  const [moveOut, setMoveOut] = useState("2026-08-31");
  const [stmt, setStmt] = useState("2026-10-02");
  const [deposit, setDeposit] = useState(1800);
  const ca = calcCalifornia(
    {
      tenantName: null, landlordName: null, depositAmount: deposit, depositPaidDate: null, amountReturned: 0, moveOutDate: moveOut,
      forwardingAddressDate: null, statementReceivedDate: stmt || null, depositProtectedDate: null, prescribedInfoDate: null, tenancyEnded: true,
    },
    [{ description: "Carpet", amount: 950, receiptProvided: false, concern: "pre_existing", exhibitIds: [] }],
    new Date("2026-11-29"),
  );
  const [ewPaid, setEwPaid] = useState("2026-05-01");
  const [ewProt, setEwProt] = useState("2026-05-31");
  const ew = calcEngland({
    tenantName: null, landlordName: null, depositAmount: 1000, depositPaidDate: ewPaid, amountReturned: 0, moveOutDate: null,
    forwardingAddressDate: null, statementReceivedDate: null, depositProtectedDate: ewProt || "never", prescribedInfoDate: ewProt || "never", tenancyEnded: true,
  });

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <Link href="/"><Logo /></Link>
        <Link href="/prepare" className="btn btn-primary">Try the app</Link>
      </header>
      <main className="mx-auto max-w-5xl space-y-8 px-4 pb-16">
        <section>
          <p className="text-sm font-bold uppercase tracking-widest text-brass">Proof page · runs in your browser · no AI, no key</p>
          <h1 className="mt-2 font-serif text-4xl font-bold">It&apos;s not a mock. Check it yourself.</h1>
          <p className="mt-3 max-w-3xl text-ink-2">
            CourtReady&apos;s safety doesn&apos;t depend on trusting the AI. Two pieces of ordinary, tested code sit between the model and
            the user: the <strong>citation check</strong> and the <strong>deadline &amp; money calculator</strong>. Below, the exact same code
            the app uses runs live on this page. Edit the inputs and watch it react.
          </p>
        </section>

        <section className="card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-bold">1. &ldquo;No citation, no claim&rdquo;</h2>
            <span className={`rounded-full px-3 py-1 text-sm font-bold ${passed === CASES.length ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad"}`}>
              {passed}/{CASES.length} checks behave as expected
            </span>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {results.map((x) => (
              <li key={x.label} className="grid gap-2 py-3 md:grid-cols-[1fr_auto]">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">{x.label}</p>
                  <p className="mt-1">&ldquo;{x.seg.text}&rdquo;</p>
                  {x.r.cites.map((c, i) => (
                    <p key={i} className="mt-1 text-xs text-muted">
                      cites <code>{c.ref}</code>
                      {c.quote && <> — &ldquo;<span className="font-serif italic">{c.quote}</span>&rdquo;</>}{" "}
                      <span className={c.ok ? "text-ok" : "text-bad"}>{c.ok ? "✓ found in source" : `✕ ${c.reason}`}</span>
                    </p>
                  ))}
                  {x.r.cites.length === 0 && <p className="mt-1 text-xs text-bad">no citation given</p>}
                </div>
                <div className="self-center"><Verdict r={x.r} /></div>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-xl border border-line bg-paper p-4">
            <p className="font-semibold">Try to fool it</p>
            <p className="text-sm text-muted">Pick a provision and type a &ldquo;quote&rdquo;. Change one word of a real quote and it gets blocked.</p>
            <div className="mt-3 grid gap-3 md:grid-cols-[14rem_1fr_auto]">
              <select className="field" value={ref} onChange={(e) => setRef(e.target.value)} aria-label="Provision">
                {[...CA.provisions, ...EW.provisions].map((p) => (
                  <option key={p.id} value={p.id}>{p.cite}</option>
                ))}
              </select>
              <input className="field" value={quote} onChange={(e) => setQuote(e.target.value)} aria-label="Quote" />
              <div className="self-center"><Verdict r={mine} /></div>
            </div>
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer text-muted">Show the verbatim statute text for this provision</summary>
              <p className="mt-2 whitespace-pre-wrap font-serif text-ink-2">
                {[...CA.provisions, ...EW.provisions].find((p) => p.id === ref)?.text}
              </p>
            </details>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-serif text-2xl font-bold">2. Deadlines and money are computed by code, not AI</h2>
          <div className="mt-4 grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-line p-4">
              <p className="font-semibold">California — Civ. Code § 1950.5</p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs font-semibold text-muted">
                <label>Moved out<input type="date" className="field mt-1" value={moveOut} onChange={(e) => setMoveOut(e.target.value)} /></label>
                <label>Statement arrived<input type="date" className="field mt-1" value={stmt} onChange={(e) => setStmt(e.target.value)} /></label>
                <label>Deposit<input type="number" className="field mt-1" value={deposit} onChange={(e) => setDeposit(Number(e.target.value) || 0)} /></label>
              </div>
              <p className="mt-3 text-sm">
                Deadline: <strong>{ca.deadline ?? "—"}</strong>{" "}
                {ca.deadlineMissed === null ? "" : ca.deadlineMissed ? <span className="font-bold text-bad">MISSED</span> : <span className="font-bold text-ok">met</span>}
              </p>
              <p className="text-sm">Claim: <strong>{money(ca.baseClaim, "USD")}</strong> + up to {money(ca.penaltyMax, "USD")} bad-faith penalty (court&apos;s discretion)</p>
              <p className="mt-2 text-xs text-muted">Rule: 21 calendar days after the tenant vacated. Penalty: up to twice the deposit.</p>
            </div>
            <div className="rounded-xl border border-line p-4">
              <p className="font-semibold">England — Housing Act 2004, ss. 213–214</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-semibold text-muted">
                <label>Deposit received<input type="date" className="field mt-1" value={ewPaid} onChange={(e) => setEwPaid(e.target.value)} /></label>
                <label>Protected (blank = never)<input type="date" className="field mt-1" value={ewProt} onChange={(e) => setEwProt(e.target.value)} /></label>
              </div>
              <p className="mt-3 text-sm">
                Last day to protect: <strong>{ew.deadline ?? "—"}</strong>{" "}
                {ew.deadlineMissed === null ? "" : ew.deadlineMissed ? <span className="font-bold text-bad">BREACH</span> : <span className="font-bold text-ok">in time</span>}
              </p>
              <p className="text-sm">Court must award: <strong>{money(ew.penaltyMin, "GBP")} – {money(ew.penaltyMax, "GBP")}</strong> on a £1,000 deposit</p>
              <p className="mt-2 text-xs text-muted">Rule: &ldquo;30 days beginning with&rdquo; the day received — so day 30 is receipt + 29. Protecting on day 31 is a breach.</p>
            </div>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-serif text-2xl font-bold">3. Where the law comes from</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {[...CA.sources, ...EW.sources].map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noreferrer" className="font-semibold text-[#23467f] underline">{s.title} ↗</a>
                <p className="text-muted">{s.versionNote}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-6">
          <h2 className="font-serif text-2xl font-bold">4. Automated tests</h2>
          <p className="mt-2 text-ink-2">
            The same rules are covered by unit tests in the repository (citation check, both calculators, hearing turn-taking, AI response
            format). Run <code className="rounded bg-paper-2 px-1">npm test</code> on a fresh clone; results are saved in <code className="rounded bg-paper-2 px-1">evidence/</code>.
          </p>
        </section>
      </main>
    </div>
  );
}
