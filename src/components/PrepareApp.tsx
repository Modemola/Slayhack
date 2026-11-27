"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { StoreProvider, useStore } from "@/lib/client/store";
import type { Step } from "@/lib/client/types";
import { SAMPLE_CASE } from "@/lib/client/sample";
import { Stepper } from "./Stepper";
import { StartStep } from "./StartStep";
import { EvidenceStep, useEvidence } from "./EvidenceStep";
import { CaseFileStep } from "./CaseFileStep";
import { HearingStep } from "./HearingStep";
import { DebriefStep } from "./DebriefStep";
import { Logo } from "./Logo";

function Shell() {
  const { state, update, reset } = useStore();
  const { addFiles } = useEvidence();

  const reachable = useMemo(() => {
    const r = new Set<Step>(["start"]);
    r.add("evidence");
    if (state.analysis) r.add("case");
    if (state.analysis) r.add("hearing");
    if (state.analysis && state.transcript.some((l) => l.speaker === "you")) r.add("debrief");
    return r;
  }, [state.analysis, state.transcript]);

  // Warn before leaving: nothing is saved.
  useEffect(() => {
    const has = state.exhibits.length > 0;
    const h = (e: BeforeUnloadEvent) => {
      if (has) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [state.exhibits.length]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [state.step]);

  async function loadSample() {
    reset();
    update({ jurisdictionId: SAMPLE_CASE.jurisdictionId, isSample: true, step: "evidence" });
    const files = await Promise.all(
      SAMPLE_CASE.files.map(async (f) => {
        const blob = await (await fetch(f.path)).blob();
        return new File([blob], f.name, { type: blob.type || "image/png" });
      }),
    );
    await addFiles(files, { fresh: true, jurisdictionId: SAMPLE_CASE.jurisdictionId });
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="shrink-0">
            <Logo />
          </Link>
          <Stepper current={state.step} reachable={reachable} onGo={(s) => update({ step: s })} />
        </div>
      </header>
      {state.isSample && (
        <div className="bg-brass-soft px-4 py-2 text-center text-sm text-ink">
          You&apos;re viewing a <strong>fictional sample case</strong>. Nothing here is real.
        </div>
      )}
      <main className="mx-auto max-w-6xl px-4 py-8">
        {state.step === "start" && <StartStep onSample={() => void loadSample()} />}
        {state.step === "evidence" && <EvidenceStep />}
        {state.step === "case" && <CaseFileStep />}
        {state.step === "hearing" && <HearingStep />}
        {state.step === "debrief" && <DebriefStep />}
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs text-muted">
        CourtReady is a preparation and education tool, not a law firm, and does not give legal advice. Always check the law
        against the official sources linked in your case file.
      </footer>
    </div>
  );
}

export function PrepareApp() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
