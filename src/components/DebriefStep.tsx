"use client";

import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/client/store";
import { ApiError, postJson } from "@/lib/client/api";
import { buildCaseFile, transcriptPayload } from "@/lib/client/casefile";
import { buildBinder } from "@/lib/client/binder";
import { getJurisdiction } from "@/lib/jurisdictions";
import type { CheckedDebrief } from "@/lib/client/types";
import type { GroundingReport } from "@/lib/grounding";
import { GroundedText, GroundingBadge } from "./Grounded";
import { LegalAidCallout } from "./LegalAid";
import { downloadJson, makeRecording } from "@/lib/client/recording";
import { useProviderStatus } from "@/lib/client/status";

type DebriefResponse = { debrief: CheckedDebrief; grounding: GroundingReport };

function Ring({ value }: { value: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const color = value >= 70 ? "var(--ok)" : value >= 45 ? "#c08a1e" : "var(--bad)";
  return (
    <svg viewBox="0 0 128 128" className="h-36 w-36" role="img" aria-label={`Readiness ${value} out of 100`}>
      <circle cx="64" cy="64" r={r} fill="none" stroke="var(--paper-2)" strokeWidth="12" />
      <circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value / 100)}
        transform="rotate(-90 64 64)"
      />
      <text x="64" y="62" textAnchor="middle" fontSize="30" fontWeight="700" fill="var(--ink)" fontFamily="var(--font-serif)">
        {value}
      </text>
      <text x="64" y="82" textAnchor="middle" fontSize="10" fill="var(--muted)" letterSpacing="1.5">
        READINESS
      </text>
    </svg>
  );
}

export function DebriefStep() {
  const { state, update, reset } = useStore();
  const j = getJurisdiction(state.jurisdictionId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [redact, setRedact] = useState(true);
  const [building, setBuilding] = useState(false);
  const asked = useRef(false);
  const d = state.debrief;
  const status = useProviderStatus();
  const [recordMode, setRecordMode] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the URL once on the client
    setRecordMode(new URLSearchParams(window.location.search).has("record"));
  }, []);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await postJson<DebriefResponse>("/api/debrief", {
        jurisdictionId: state.jurisdictionId,
        caseFile: buildCaseFile(state),
        transcript: transcriptPayload(state),
      });
      update({ debrief: res.debrief, debriefGrounding: res.grounding });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create the debrief.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!asked.current && !state.debrief && state.transcript.length > 0) {
      asked.current = true;
      void load();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function download() {
    setBuilding(true);
    try {
      const bytes = await buildBinder(state, { redactContacts: redact });
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "courtready-hearing-binder.pdf";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } finally {
      setBuilding(false);
    }
  }

  return (
    <div className="space-y-6">
      {loading && (
        <div className="card p-8 text-center" role="status">
          <p className="font-serif text-xl font-bold">Reviewing your hearing…</p>
          <p className="mt-1 text-sm text-muted">Scoring every answer against what the law requires you to prove.</p>
        </div>
      )}
      {error && (
        <div className="rounded-lg bg-bad-soft p-4 text-sm text-bad">
          {error}{" "}
          <button type="button" className="font-semibold underline" onClick={() => void load()}>
            Retry
          </button>
        </div>
      )}

      {d && (
        <>
          <section className="card grid items-center gap-6 p-6 md:grid-cols-[auto_1fr]">
            <Ring value={d.readiness} />
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brass">
                Preparation: {d.outlook} · not a prediction of the verdict
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold">{d.headline}</h2>
              <ul className="mt-3 space-y-1 text-sm text-ink-2">
                {d.strengths.map((s, i) => (
                  <li key={i}>✓ {s}</li>
                ))}
              </ul>
              <div className="mt-3">
                <GroundingBadge report={state.debriefGrounding} />
              </div>
            </div>
          </section>

          <section className="card p-6">
            <h3 className="font-serif text-xl font-bold">How you did on each element</h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {j.elements.map((el) => {
                const s = d.elementScores.find((x) => x.elementId === el.id);
                const score = Math.max(0, Math.min(3, Math.round(s?.score ?? 0)));
                return (
                  <li key={el.id} className="rounded-xl border border-line p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{el.title}</p>
                      <span className="flex gap-1" aria-label={`${score} of 3`}>
                        {[1, 2, 3].map((k) => (
                          <span key={k} className={`h-2.5 w-5 rounded-full ${k <= score ? "bg-ok" : "bg-paper-2"}`} />
                        ))}
                      </span>
                    </div>
                    {s?.note && <p className="mt-1 text-xs text-muted">{s.note}</p>}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card p-6">
            <h3 className="font-serif text-xl font-bold">Make these answers stronger</h3>
            <ol className="mt-4 space-y-5">
              {d.improvements.map((im, i) => (
                <li key={i} className="rounded-xl border border-line p-4">
                  <p className="text-sm font-semibold text-brass">The question: “{im.question}”</p>
                  <p className="mt-2 text-sm text-muted">
                    <span className="font-semibold">You said:</span> “{im.yourAnswer}”
                  </p>
                  <p className="mt-1 text-sm text-warn">
                    <span className="font-semibold">Issue:</span> {im.issue}
                  </p>
                  <p className="mt-3 rounded-lg bg-ok-soft p-3 text-sm leading-relaxed text-ink">
                    <span className="font-semibold text-ok">Try saying: </span>
                    <GroundedText segments={im.betterAnswer} />
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="card p-6">
              <h3 className="font-serif text-xl font-bold">Bring to court</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {d.bringToCourt.map((b, i) => (
                  <li key={i} className="flex gap-2">
                    <input type="checkbox" aria-label={b} className="mt-1 accent-[#13233a]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="card p-6">
              <h3 className="font-serif text-xl font-bold">Next steps</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">
                <GroundedText segments={d.nextSteps} />
              </p>
            </section>
          </div>
        </>
      )}

      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-serif text-xl font-bold">Your court binder (PDF)</h3>
            <p className="text-sm text-ink-2">
              Summary, damages, timeline, the law word-for-word, hearing notes, and every exhibit numbered — built in your browser.
            </p>
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={redact} onChange={(e) => setRedact(e.target.checked)} />
              Redact phone numbers and emails in the written pages
            </label>
          </div>
          <button type="button" className="btn btn-primary" disabled={building || !state.analysis} onClick={() => void download()}>
            {building ? "Building…" : "Download binder"}
          </button>
        </div>
      </section>

      <LegalAidCallout jurisdictionId={state.jurisdictionId} reasons={[]} tone="info" />

      {recordMode && state.isSample && !state.recording && d && status?.configured && (
        <div className="card flex flex-wrap items-center justify-between gap-3 border-dashed p-4">
          <p className="text-sm text-ink-2">Operator tool: save this real run as the public recorded demo.</p>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => downloadJson(makeRecording(state, { label: status.label ?? "", models: status.models ?? {} }), "recording.json")}
          >
            Export recording.json
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="btn btn-ghost" onClick={() => update({ step: "hearing", transcript: [], hearingClosed: false, debrief: null, recording: null })}>
          ↺ Practice again
        </button>
        <button
          type="button"
          className="btn btn-ghost text-bad"
          onClick={() => {
            if (confirm("Delete all evidence and case data from this tab?")) reset();
          }}
        >
          🗑 Delete everything
        </button>
      </div>
    </div>
  );
}
