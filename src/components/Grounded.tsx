"use client";

import { useId, useState } from "react";
import { getJurisdiction } from "@/lib/jurisdictions";
import type { CiteCheck, SegmentCheck } from "@/lib/schemas";
import { useStore } from "@/lib/client/store";
import type { GroundingReport } from "@/lib/grounding";

export function CitationChip({ cite, index }: { cite: CiteCheck; index: number }) {
  const { state } = useStore();
  const [open, setOpen] = useState(false);
  const id = useId();
  const j = getJurisdiction(state.jurisdictionId);

  let label = "";
  let title = "";
  let body = "";
  let href: string | undefined;
  if (cite.kind === "law") {
    const p = j.provisions.find((x) => x.id === cite.ref);
    const src = p ? j.sources.find((s) => s.id === p.sourceId) : undefined;
    label = p ? p.cite.replace(/^Cal\. Civ\. Code § ?/, "").replace(/^Housing Act 2004, /, "") : cite.ref;
    title = p?.cite ?? cite.ref;
    body = p?.text ?? "";
    href = src?.url;
  } else {
    const ex = state.exhibits.find((e) => e.id === cite.ref);
    label = ex?.label.replace("Exhibit", "Ex.") ?? cite.ref;
    title = ex ? `${ex.label} — ${ex.extraction?.title ?? ex.fileName}` : cite.ref;
    body = ex?.extraction?.transcript ?? "";
  }

  return (
    <span className="relative inline-block align-baseline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={`ml-1 rounded-md px-1.5 py-0.5 text-[0.7rem] font-semibold leading-none ${
          cite.ok
            ? cite.kind === "law"
              ? "bg-brass-soft text-brass hover:bg-[#ecdcbc]"
              : "bg-[#e6edf8] text-[#23467f] hover:bg-[#d6e2f5]"
            : "bg-bad-soft text-bad line-through"
        }`}
        title={cite.ok ? `Verified source ${index + 1}` : `Rejected citation: ${cite.reason}`}
      >
        {cite.kind === "law" ? "§ " : ""}
        {label}
      </button>
      {open && (
        <span
          id={id}
          role="dialog"
          className="absolute left-0 top-6 z-30 block w-[min(26rem,85vw)] rounded-xl border border-line bg-white p-3 text-left text-sm shadow-xl"
        >
          <span className="flex items-start justify-between gap-2">
            <span className="font-semibold text-ink">{title}</span>
            <button type="button" className="text-muted hover:text-ink" onClick={() => setOpen(false)} aria-label="Close">
              ✕
            </button>
          </span>
          <span className={`mt-1 block text-xs font-semibold ${cite.ok ? "text-ok" : "text-bad"}`}>
            {cite.ok ? "✓ Quote verified against the source" : `✕ Rejected: ${cite.reason}`}
          </span>
          {cite.quote && (
            <span className="mt-2 block rounded-md bg-paper-2 p-2 font-serif italic text-ink-2">“{cite.quote}”</span>
          )}
          {body && (
            <span className="mt-2 block max-h-40 overflow-auto whitespace-pre-wrap text-xs text-muted">{body}</span>
          )}
          {href && (
            <a className="mt-2 block text-xs font-semibold text-[#23467f] underline" href={href} target="_blank" rel="noreferrer">
              Open official source ↗
            </a>
          )}
        </span>
      )}
    </span>
  );
}

export function GroundedText({ segments, showBlocked = true }: { segments: SegmentCheck[]; showBlocked?: boolean }) {
  return (
    <>
      {segments.map((s, i) => {
        if (s.status === "blocked") {
          if (!showBlocked) return null;
          return (
            <span key={i} className="mr-1 rounded bg-bad-soft px-1 text-bad">
              <span className="line-through decoration-bad/60">{s.text}</span>{" "}
              <span className="whitespace-nowrap text-[0.7rem] font-bold uppercase tracking-wide">⛔ blocked: no verifiable source</span>
              {s.cites.map((c, k) => (
                <CitationChip key={k} cite={c} index={k} />
              ))}{" "}
            </span>
          );
        }
        return (
          <span key={i} className="mr-1">
            {s.text}
            {s.cites
              .filter((c) => c.ok)
              .map((c, k) => (
                <CitationChip key={k} cite={c} index={k} />
              ))}{" "}
          </span>
        );
      })}
    </>
  );
}

export function GroundingBadge({ report, label = "Grounding check" }: { report: GroundingReport | null; label?: string }) {
  if (!report) return null;
  const clean = report.blocked === 0;
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
        clean ? "border-ok/30 bg-ok-soft text-ok" : "border-warn/30 bg-warn-soft text-warn"
      }`}
      title="Every factual or legal sentence must cite the statute text or your own evidence. Software verifies each quote; anything unverifiable is blocked."
    >
      <span aria-hidden>{clean ? "🛡️" : "⚠️"}</span>
      {label}: {report.verified}/{report.checked} claims verified
      {report.blocked > 0 && <span>· {report.blocked} blocked</span>}
    </div>
  );
}
