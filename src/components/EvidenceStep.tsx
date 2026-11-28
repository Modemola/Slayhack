"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/client/store";
import { ApiError, dataUrl, fileToPayload, postJson } from "@/lib/client/api";
import type { Exhibit, Extraction, Fact } from "@/lib/schemas";
import type { CheckedAnalysis } from "@/lib/client/types";
import type { GroundingReport } from "@/lib/grounding";

type ExtractionWithChecks = Omit<Extraction, "facts"> & { facts: (Extraction["facts"][number] & { quoteVerified: boolean })[] };
type ExtractResponse = { results: { exhibitId: string; extraction?: ExtractionWithChecks; error?: string }[] };
type AnalyzeResponse = { analysis: CheckedAnalysis; grounding: GroundingReport };

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,application/pdf,text/plain";
const MAX_FILES = 15;

export function useEvidence() {
  const { state, update } = useStore();
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });

  /** Reads several exhibits in one request (fewer AI calls = more runs on a free quota). */
  const runBatch = useCallback(
    async (batch: Exhibit[], jurisdictionId?: "CA" | "EW") => {
      const ids = new Set(batch.map((e) => e.id));
      update((s) => ({ exhibits: s.exhibits.map((e) => (ids.has(e.id) ? { ...e, status: "reading", error: undefined } : e)) }));
      try {
        const res = await postJson<ExtractResponse>("/api/extract", {
          jurisdictionId: jurisdictionId ?? stateRef.current.jurisdictionId,
          exhibits: batch.map((ex) => ({ id: ex.id, label: ex.label, fileName: ex.fileName, mediaType: ex.mediaType, data: ex.data })),
        });
        update((s) => {
          let facts = s.facts.filter((f) => !ids.has(f.exhibitId));
          const exhibits = s.exhibits.map((e) => {
            const r = res.results.find((x) => x.exhibitId === e.id);
            if (!r) return e;
            if (!r.extraction) return { ...e, status: "error" as const, error: r.error ?? "Could not read this file." };
            facts = facts.concat(
              r.extraction.facts.map((f, i) => ({
                ...f,
                id: `${e.id}-f${i + 1}`,
                exhibitId: e.id,
                state: f.quoteVerified && f.confidence !== "low" ? ("confirmed" as const) : ("unreviewed" as const),
              })),
            );
            return { ...e, status: "done" as const, extraction: r.extraction };
          });
          return { exhibits, facts, analysis: null };
        });
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : "Could not read these files.";
        update((s) => ({ exhibits: s.exhibits.map((e) => (ids.has(e.id) ? { ...e, status: "error", error: msg } : e)) }));
      }
    },
    [update],
  );

  const runExtraction = useCallback((ex: Exhibit) => runBatch([ex]), [runBatch]);

  const addFiles = useCallback(
    async (files: File[], opts?: { fresh?: boolean; jurisdictionId?: "CA" | "EW" }) => {
      const existing = opts?.fresh ? [] : stateRef.current.exhibits;
      const room = MAX_FILES - existing.length;
      const take = files.slice(0, Math.max(0, room));
      const nextNum = existing.reduce((m, e) => Math.max(m, Number(e.id.split("-")[1])), 0) + 1;
      const made: Exhibit[] = [];
      for (let i = 0; i < take.length; i++) {
        const f = take[i];
        try {
          const payload = await fileToPayload(f);
          const n = nextNum + i;
          made.push({
            id: `ex-${n}`,
            label: `Exhibit ${n}`,
            fileName: f.name,
            mediaType: payload.mediaType,
            data: payload.data,
            status: "pending",
          });
        } catch {
          /* skip unreadable files */
        }
      }
      update((s) => ({ exhibits: [...s.exhibits, ...made] }));
      // Group into batches of up to 6 files / ~3.5 MB, read one batch at a time.
      const batches: Exhibit[][] = [];
      let cur: Exhibit[] = [];
      let size = 0;
      for (const ex of made) {
        if (cur.length && (cur.length === 6 || size + ex.data.length > 3_500_000)) {
          batches.push(cur);
          cur = [];
          size = 0;
        }
        cur.push(ex);
        size += ex.data.length;
      }
      if (cur.length) batches.push(cur);
      for (const b of batches) await runBatch(b, opts?.jurisdictionId);
    },
    [runBatch, update],
  );

  return { addFiles, runExtraction };
}

export function EvidenceStep() {
  const { state, update } = useStore();
  const { addFiles, runExtraction } = useEvidence();
  const [drag, setDrag] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const busy = state.exhibits.some((e) => e.status === "reading" || e.status === "pending");
  const confirmed = state.facts.filter((f) => f.state === "confirmed");
  const toReview = state.facts.filter((f) => f.state === "unreviewed");

  async function buildCase() {
    setAnalyzing(true);
    setError(null);
    try {
      const exhibits = state.exhibits
        .filter((e) => e.extraction)
        .map((e) => ({ id: e.id, label: e.label, title: e.extraction!.title, transcript: e.extraction!.transcript }));
      const res = await postJson<AnalyzeResponse>("/api/analyze", {
        jurisdictionId: state.jurisdictionId,
        exhibits,
        facts: confirmed.map((f) => ({
          id: f.id,
          exhibitId: f.exhibitId,
          date: f.date,
          description: f.description,
          quote: f.quote,
          category: f.category,
          amount: f.amount,
        })),
        notes: state.notes || undefined,
      });
      update({
        analysis: res.analysis,
        analysisGrounding: res.grounding,
        numbers: res.analysis.numbers,
        deductions: res.analysis.deductions,
        step: "case",
        transcript: [],
        hearingClosed: false,
        debrief: null,
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong building the case file.");
    } finally {
      setAnalyzing(false);
    }
  }

  function setFact(id: string, patch: Partial<Fact>) {
    update((s) => ({ facts: s.facts.map((f) => (f.id === id ? { ...f, ...patch } : f)), analysis: null }));
  }

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold">Add your evidence</h2>
            <p className="mt-1 text-ink-2">
              Screenshots of texts and emails, the lease, receipts, the landlord&apos;s statement, move-in/move-out photos.
            </p>
          </div>
          <p className="text-sm text-muted">
            {state.exhibits.length}/{MAX_FILES} files
          </p>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            void addFiles(Array.from(e.dataTransfer.files));
          }}
          className={`mt-4 grid place-items-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
            drag ? "border-navy bg-[#f3f6fb]" : "border-line bg-paper"
          }`}
        >
          <p className="font-semibold">Drop files here</p>
          <p className="text-sm text-muted">Images, PDFs or text files · each exhibit is numbered for court</p>
          <button type="button" className="btn btn-ghost mt-3" onClick={() => inputRef.current?.click()}>
            Choose files
          </button>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            multiple
            className="sr-only"
            onChange={(e) => {
              void addFiles(Array.from(e.target.files ?? []));
              e.target.value = "";
            }}
          />
        </div>

        {state.exhibits.length > 0 && (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {state.exhibits.map((ex) => (
              <li key={ex.id} className="flex gap-3 rounded-xl border border-line bg-white p-3">
                <div className="h-20 w-16 shrink-0 overflow-hidden rounded-md border border-line bg-paper-2">
                  {ex.mediaType.startsWith("image/") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={dataUrl(ex.mediaType, ex.data)} alt={`${ex.label} preview`} className="h-full w-full object-cover object-top" />
                  ) : (
                    <span className="grid h-full place-items-center text-xs font-bold text-muted">{ex.mediaType === "application/pdf" ? "PDF" : "TXT"}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-wide text-brass">{ex.label}</p>
                  <p className="truncate text-sm font-semibold">{ex.extraction?.title ?? ex.fileName}</p>
                  <p className="mt-1 text-xs">
                    {ex.status === "reading" || ex.status === "pending" ? (
                      <span className="text-muted">Reading…</span>
                    ) : ex.status === "error" ? (
                      <span className="text-bad">
                        {ex.error}{" "}
                        <button type="button" className="underline" onClick={() => void runExtraction(ex)}>
                          Retry
                        </button>
                      </span>
                    ) : (
                      <span className="text-ok">
                        ✓ {state.facts.filter((f) => f.exhibitId === ex.id).length} facts found
                      </span>
                    )}
                  </p>
                  {ex.extraction?.warnings?.length ? (
                    <p className="mt-1 line-clamp-2 text-xs text-warn" title={ex.extraction.warnings.join("\n")}>
                      ⚠ {ex.extraction.warnings[0]}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${ex.label}`}
                  className="self-start text-muted hover:text-bad"
                  onClick={() =>
                    update((s) => ({
                      exhibits: s.exhibits.filter((e) => e.id !== ex.id),
                      facts: s.facts.filter((f) => f.exhibitId !== ex.id),
                      analysis: null,
                    }))
                  }
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {state.facts.length > 0 && (
        <section className="card p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold">Check the facts</h2>
              <p className="mt-1 text-ink-2">
                You stay in control: only <strong>confirmed</strong> facts go into your case. Each one is tied to the exact words in your evidence.
              </p>
            </div>
            <p className="text-sm">
              <span className="font-semibold text-ok">{confirmed.length} confirmed</span>
              {toReview.length > 0 && <span className="ml-2 font-semibold text-warn">{toReview.length} need review</span>}
            </p>
          </div>

          <ol className="mt-4 divide-y divide-line">
            {[...state.facts]
              .sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999"))
              .map((f) => {
                const ex = state.exhibits.find((e) => e.id === f.exhibitId);
                return (
                  <li key={f.id} className={`grid gap-2 py-3 sm:grid-cols-[7.5rem_1fr_auto] ${f.state === "rejected" ? "opacity-50" : ""}`}>
                    <input
                      type="date"
                      aria-label="Fact date"
                      className="field h-9 py-1 text-sm"
                      value={f.date ?? ""}
                      onChange={(e) => setFact(f.id, { date: e.target.value || null })}
                    />
                    <div className="min-w-0">
                      <input
                        aria-label="Fact description"
                        className="w-full rounded-md border border-transparent bg-transparent px-1 text-sm font-medium hover:border-line focus:border-line"
                        value={f.description}
                        onChange={(e) => setFact(f.id, { description: e.target.value })}
                      />
                      <p className="mt-1 px-1 text-xs text-muted">
                        <span className="font-semibold text-brass">{ex?.label}</span> ·{" "}
                        <span className="font-serif italic">“{f.quote}”</span>{" "}
                        {f.quoteVerified ? (
                          <span className="font-semibold text-ok" title="This quote was found in the exhibit">✓ quote found</span>
                        ) : (
                          <span className="font-semibold text-bad" title="This quote could not be found in the exhibit text — check it">✕ quote not found</span>
                        )}
                        {f.confidence !== "high" && <span className="ml-1 text-warn">· {f.confidence} confidence</span>}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold ${f.state === "confirmed" ? "bg-ok text-white" : "border border-line hover:bg-ok-soft"}`}
                        onClick={() => setFact(f.id, { state: "confirmed" })}
                        aria-pressed={f.state === "confirmed"}
                      >
                        ✓ Confirm
                      </button>
                      <button
                        type="button"
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold ${f.state === "rejected" ? "bg-bad text-white" : "border border-line hover:bg-bad-soft"}`}
                        onClick={() => setFact(f.id, { state: "rejected" })}
                        aria-pressed={f.state === "rejected"}
                      >
                        ✕ Wrong
                      </button>
                    </div>
                  </li>
                );
              })}
          </ol>

          <div className="mt-5">
            <label htmlFor="notes" className="text-sm font-bold uppercase tracking-wide text-muted">
              Anything the evidence doesn&apos;t show? (optional)
            </label>
            <textarea
              id="notes"
              rows={3}
              className="field mt-2"
              placeholder="e.g. The carpet was already stained when I moved in; I never received anything by mail."
              value={state.notes}
              onChange={(e) => update({ notes: e.target.value, analysis: null })}
            />
            <p className="mt-1 text-xs text-muted">Your own statements are not evidence on their own — the case file will flag anything that still needs proof.</p>
          </div>

          {error && <p className="mt-4 rounded-lg bg-bad-soft p-3 text-sm text-bad">{error}</p>}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-primary" disabled={busy || analyzing || confirmed.length === 0} onClick={() => void buildCase()}>
              {analyzing ? "Building your case file…" : "Build my case file →"}
            </button>
            {busy && <span className="text-sm text-muted">Still reading evidence…</span>}
            {analyzing && <span className="text-sm text-muted">Checking every element against the law. This takes about a minute.</span>}
          </div>
        </section>
      )}
    </div>
  );
}
