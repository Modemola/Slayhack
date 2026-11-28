"use client";

import { JURISDICTIONS } from "@/lib/jurisdictions";
import { useStore } from "@/lib/client/store";
import { LANGUAGES, type Triage } from "@/lib/client/types";
import { LegalAidCallout } from "./LegalAid";
import { SAMPLE_CASE } from "@/lib/client/sample";
import { useEffect, useState } from "react";
import { recordingAvailable } from "@/lib/client/recording";
import { useProviderStatus } from "@/lib/client/status";

const TRIAGE: { key: keyof Triage; label: string; reason: string }[] = [
  { key: "eviction", label: "I'm being evicted or have an eviction hearing", reason: "Eviction cases have strict deadlines and serious consequences." },
  { key: "discrimination", label: "I think I was treated unfairly because of who I am (race, disability, family, etc.)", reason: "Possible housing discrimination." },
  { key: "safety", label: "I feel unsafe, threatened or harassed by the landlord", reason: "Safety or harassment concerns." },
  { key: "injury", label: "Someone was hurt, or there's serious property damage", reason: "Personal injury or major damage claims." },
];

export function StartStep({ onSample, onRecording }: { onSample: () => void; onRecording: () => void }) {
  const { state, update } = useStore();
  const status = useProviderStatus();
  const [hasRecording, setHasRecording] = useState(false);
  useEffect(() => {
    let live = true;
    void recordingAvailable().then((ok) => live && setHasRecording(ok));
    return () => {
      live = false;
    };
  }, []);
  const flagged = TRIAGE.filter((t) => state.triage[t.key]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <section className="card p-6">
        <h2 className="font-serif text-2xl font-bold">Let&apos;s set up your case</h2>
        <p className="mt-1 text-ink-2">
          CourtReady helps with one thing, done carefully: getting a <strong>rental deposit</strong> back in small claims court.
        </p>

        <fieldset className="mt-6">
          <legend className="text-sm font-bold uppercase tracking-wide text-muted">Where was the rental?</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {Object.values(JURISDICTIONS).map((j) => {
              const selected = state.jurisdictionId === j.id;
              return (
                <label
                  key={j.id}
                  className={`cursor-pointer rounded-xl border-2 p-4 transition ${
                    selected ? "border-navy bg-[#f3f6fb]" : "border-line bg-white hover:border-ink-2/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="jurisdiction"
                    className="sr-only"
                    checked={selected}
                    onChange={() => update({ jurisdictionId: j.id })}
                  />
                  <span className="block font-semibold">{j.name}</span>
                  <span className="mt-1 block text-sm text-muted">{j.claimName}</span>
                  <span className="mt-2 block text-xs text-muted">{j.court}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mt-6">
          <legend className="text-sm font-bold uppercase tracking-wide text-muted">Safety check — tick anything that applies</legend>
          <div className="mt-2 space-y-2">
            {TRIAGE.map((t) => (
              <label key={t.key} className="flex items-start gap-3 rounded-lg p-2 hover:bg-paper-2">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-[#13233a]"
                  checked={state.triage[t.key]}
                  onChange={(e) => update((s) => ({ triage: { ...s.triage, [t.key]: e.target.checked } }))}
                />
                <span className="text-sm">{t.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {flagged.length > 0 && (
          <div className="mt-4">
            <LegalAidCallout jurisdictionId={state.jurisdictionId} reasons={flagged.map((f) => f.reason)} />
          </div>
        )}

        <div className="mt-6">
          <label htmlFor="lang" className="text-sm font-bold uppercase tracking-wide text-muted">
            Practice the hearing in
          </label>
          <select
            id="lang"
            className="field mt-2 max-w-xs"
            value={state.language.code}
            onChange={(e) => update({ language: LANGUAGES.find((l) => l.code === e.target.value) ?? LANGUAGES[0] })}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-muted">Your court binder is always produced in English for the judge.</p>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => update({ step: "evidence", isSample: false })}
            disabled={flagged.length > 0 && (state.triage.eviction || state.triage.safety)}
          >
            Continue to evidence →
          </button>
          {flagged.length > 0 && (state.triage.eviction || state.triage.safety) && (
            <span className="text-sm text-warn">Please contact legal aid first — your situation needs more than practice.</span>
          )}
        </div>
      </section>

      <aside className="space-y-4">
        <div className="card overflow-hidden">
          <div className="bg-navy p-5 text-white">
            <p className="text-xs font-bold uppercase tracking-widest text-[#e8d3a8]">Try it in 60 seconds</p>
            <h3 className="mt-1 font-serif text-xl font-bold">Sample case</h3>
          </div>
          <div className="p-5">
            <p className="font-semibold">{SAMPLE_CASE.title}</p>
            <p className="mt-2 text-sm text-ink-2">{SAMPLE_CASE.blurb}</p>
            {hasRecording && (
              <>
                <button type="button" className="btn btn-brass mt-4 w-full" onClick={onRecording}>
                  ▶ Watch a recorded run
                </button>
                <p className="mt-1 text-xs text-muted">A saved real run — instant, uses no AI quota.</p>
              </>
            )}
            <button type="button" className={`btn ${hasRecording ? "btn-ghost" : "btn-brass"} mt-3 w-full`} onClick={onSample} disabled={status?.configured === false}>
              Run it live with the sample evidence
            </button>
            {status?.configured === false && <p className="mt-1 text-xs text-warn">Live AI isn&apos;t configured on this server.</p>}
            <p className="mt-2 text-xs text-muted">All names and documents are fictional.</p>
          </div>
        </div>
        <div className="card p-5 text-sm text-ink-2">
          <p className="font-semibold text-ink">Your privacy</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Nothing is saved. Close this tab and your case is gone.</li>
            <li>Our server stores nothing.</li>
            {status?.configured && (
              <li>
                AI provider: <strong>{status.label}</strong>. {status.dataNote}
              </li>
            )}
            <li>You can delete everything at any time.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
