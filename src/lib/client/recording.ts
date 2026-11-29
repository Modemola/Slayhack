"use client";

import type { AppState } from "./types";
import { SAMPLE_CASE } from "./sample";
import { fileToPayload } from "./api";
import type { Exhibit } from "../schemas";

/**
 * A recording is the saved output of one REAL end-to-end run of the fictional
 * sample case. It lets judges click through the full flow without spending the
 * free AI quota. It is always labelled as a recording in the UI.
 */
export interface Recording {
  version: 1;
  recordedAt: string;
  provider: { label: string; models: Record<string, string> };
  note: string;
  state: Omit<AppState, "step" | "isSample" | "recording" | "exhibits"> & {
    exhibits: (Omit<Exhibit, "data"> & { samplePath: string })[];
  };
}

export const RECORDING_URL = "/sample/recording.json";

export function makeRecording(state: AppState, provider: Recording["provider"]): Recording {
  const { exhibits, step: _s, isSample: _i, recording: _r, ...rest } = state;
  void _s;
  void _i;
  void _r;
  return {
    version: 1,
    recordedAt: new Date().toISOString(),
    provider,
    note: "Recorded live run of the fictional sample case. Tenant answers in the hearing were typed by the demo operator.",
    state: {
      ...rest,
      exhibits: exhibits.map((e) => {
        const { data: _d, ...meta } = e;
        void _d;
        const path = SAMPLE_CASE.files.find((f) => f.name === e.fileName)?.path ?? "";
        return { ...meta, samplePath: path };
      }),
    },
  };
}

export async function loadRecording(): Promise<Partial<AppState> | null> {
  const res = await fetch(RECORDING_URL, { cache: "no-store" });
  if (!res.ok) return null;
  const rec = (await res.json()) as Recording;
  const exhibits: Exhibit[] = await Promise.all(
    rec.state.exhibits.map(async (e) => {
      const blob = await (await fetch(e.samplePath)).blob();
      const payload = await fileToPayload(new File([blob], e.fileName, { type: blob.type || "image/png" }));
      const { samplePath: _p, ...meta } = e;
      void _p;
      return { ...meta, mediaType: payload.mediaType, data: payload.data };
    }),
  );
  return {
    ...rec.state,
    exhibits,
    isSample: true,
    step: "case",
    recording: {
      recordedAt: rec.recordedAt,
      providerLabel: rec.provider.label,
      models: Array.from(new Set(Object.values(rec.provider.models))).join(", "),
    },
  };
}

/** public/sample/manifest.json says whether a recording has been published (avoids a 404 probe). */
export async function recordingAvailable(): Promise<boolean> {
  try {
    const res = await fetch("/sample/manifest.json", { cache: "no-store" });
    if (!res.ok) return false;
    const m = (await res.json()) as { recording?: boolean };
    return m.recording === true;
  } catch {
    return false;
  }
}

export function downloadJson(obj: unknown, name: string) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
