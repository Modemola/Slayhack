"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/client/store";
import { ApiError, postJson } from "@/lib/client/api";
import { buildCaseFile } from "@/lib/client/casefile";
import { useSpeechInput, useSpeechOutput } from "@/lib/client/speech";
import type { HearingTurn, SegmentCheck, TranscriptLine } from "@/lib/schemas";
import { CitationChip } from "./Grounded";

type TurnResponse = { turn: HearingTurn; grounding: SegmentCheck; closing: boolean };

let lineSeq = 0;
const newId = () => `l${Date.now()}-${lineSeq++}`;

function Avatar({ who, active }: { who: "judge" | "landlord"; active: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-2 transition ${active ? "opacity-100" : "opacity-60"}`}>
      <div
        className={`grid h-16 w-16 place-items-center rounded-full text-3xl shadow-inner ${
          who === "judge" ? "bg-navy text-white" : "bg-[#e9e3d6] text-ink"
        } ${active ? "ring-4 ring-brass/60" : ""}`}
        aria-hidden
      >
        {who === "judge" ? "⚖️" : "🏢"}
      </div>
      <div className="flex h-4 items-end gap-0.5" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-1 rounded-full bg-brass ${active ? "speaking-bar" : "h-1"}`}
            style={active ? { height: "100%", animationDelay: `${i * 0.12}s` } : undefined}
          />
        ))}
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-muted">{who === "judge" ? "Judge" : "Landlord"}</p>
    </div>
  );
}

export function HearingStep() {
  const { state, update } = useStore();
  const [voiceOn, setVoiceOn] = useState(true);
  const [coachOn, setCoachOn] = useState(true);
  const [draft, setDraft] = useState("");
  const [exhibitId, setExhibitId] = useState<string | undefined>();
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mic = useSpeechInput(state.language.code);
  const tts = useSpeechOutput(state.language.code);
  const endRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const playRef = useRef(false);

  /** Replays a recorded hearing aloud, line by line. */
  async function playAloud() {
    if (playing) {
      playRef.current = false;
      tts.stopSpeaking();
      setPlaying(false);
      return;
    }
    playRef.current = true;
    setPlaying(true);
    for (const l of state.transcript) {
      if (!playRef.current) break;
      document.getElementById(l.id)?.scrollIntoView({ behavior: "smooth", block: "center" });
      await tts.speak(l.text, l.speaker);
    }
    playRef.current = false;
    setPlaying(false);
  }
  const started = useRef(false);

  const lastAi = [...state.transcript].reverse().find((l) => l.speaker !== "you");
  const awaitingUser = !!lastAi && state.transcript[state.transcript.length - 1]?.speaker !== "you" && !state.hearingClosed;

  const requestTurn = useCallback(
    async (transcript: TranscriptLine[]) => {
      setThinking(true);
      setError(null);
      try {
        const res = await postJson<TurnResponse>("/api/hearing", {
          jurisdictionId: state.jurisdictionId,
          caseFile: buildCaseFile(state),
          transcript: transcript.map((l) => ({ speaker: l.speaker, text: l.text, ...(l.exhibitId ? { exhibitId: l.exhibitId } : {}) })),
          language: state.language.name,
        });
        const line: TranscriptLine = {
          id: newId(),
          speaker: res.turn.speaker,
          text: res.turn.text,
          turn: res.turn,
          grounding: [res.grounding],
        };
        update((s) => ({ transcript: [...s.transcript, line], hearingClosed: res.closing }));
        setThinking(false);
        if (voiceOn) await tts.speak(res.turn.text, res.turn.speaker);
      } catch (err) {
        setThinking(false);
        setError(err instanceof ApiError ? err.message : "The courtroom connection dropped. Try again.");
      }
    },
    [state, update, voiceOn, tts],
  );

  useEffect(() => {
    if (!started.current && state.transcript.length === 0) {
      started.current = true;
      void requestTurn([]);
    }
  }, [requestTurn, state.transcript.length]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [state.transcript.length, thinking]);

  function send() {
    const text = (mic.listening ? mic.stop() : draft).trim();
    if (!text && !exhibitId) return;
    tts.stopSpeaking();
    const ex = state.exhibits.find((e) => e.id === exhibitId);
    const line: TranscriptLine = {
      id: newId(),
      speaker: "you",
      text: text || `I'd like to show you ${ex?.label}.`,
      exhibitId,
    };
    const next = [...state.transcript, line];
    update({ transcript: next });
    setDraft("");
    setExhibitId(undefined);
    void requestTurn(next);
  }

  function toggleMic() {
    if (mic.listening) {
      const t = mic.stop();
      setDraft(t);
    } else {
      tts.stopSpeaking();
      mic.start();
    }
  }

  const coach = lastAi?.turn?.coachNote;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <section className="card flex min-h-[70vh] flex-col overflow-hidden">
        {/* Bench */}
        <div className="flex items-end justify-around border-b border-line bg-gradient-to-b from-[#f3ede0] to-white px-4 pb-4 pt-6">
          <Avatar who="landlord" active={tts.speaking === "landlord"} />
          <div className="text-center">
            <p className="font-serif text-lg font-bold">Practice hearing</p>
            <p className="text-xs text-muted">Not a real court · {state.language.name}</p>
          </div>
          <Avatar who="judge" active={tts.speaking === "judge"} />
        </div>

        {/* Transcript */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5" aria-live="polite">
          {state.transcript.map((l) => {
            const ex = l.exhibitId ? state.exhibits.find((e) => e.id === l.exhibitId) : undefined;
            const g = l.grounding?.[0];
            return (
              <div key={l.id} id={l.id} className={`flex ${l.speaker === "you" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    l.speaker === "you"
                      ? "rounded-br-sm bg-navy text-white"
                      : l.speaker === "judge"
                        ? "rounded-bl-sm border border-line bg-white"
                        : "rounded-bl-sm border border-[#e3d6bb] bg-[#fbf6ea]"
                  }`}
                >
                  <p className={`text-[0.7rem] font-bold uppercase tracking-widest ${l.speaker === "you" ? "text-[#e8d3a8]" : "text-brass"}`}>
                    {l.speaker === "you" ? "You" : l.speaker === "judge" ? "Judge" : "Landlord"}
                  </p>
                  <p className="mt-1 leading-relaxed">
                    {l.text}
                    {g?.cites.filter((c) => c.ok).map((c, i) => <CitationChip key={i} cite={c} index={i} />)}
                  </p>
                  {g?.status === "blocked" && (
                    <p className="mt-1 text-xs font-semibold text-bad">⚠ This statement could not be verified against the law pack — don&apos;t rely on it.</p>
                  )}
                  {ex && (
                    <p className={`mt-2 inline-flex rounded-md px-2 py-0.5 text-xs font-semibold ${l.speaker === "you" ? "bg-white/15" : "bg-paper-2"}`}>
                      📎 Presented {ex.label}: {ex.extraction?.title}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
          {thinking && (
            <p className="text-sm italic text-muted" role="status">
              {state.transcript.length === 0 ? "The judge is entering…" : "…"}
            </p>
          )}
          {error && (
            <div className="rounded-lg bg-bad-soft p-3 text-sm text-bad">
              {error}{" "}
              <button type="button" className="font-semibold underline" onClick={() => void requestTurn(state.transcript)}>
                Retry
              </button>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Answer box */}
        {state.hearingClosed ? (
          <div className="border-t border-line bg-paper-2 p-5 text-center">
            <p className="font-serif text-lg font-bold">The hearing is over.</p>
            <div className="mt-3 flex flex-wrap justify-center gap-3">
              {state.recording && tts.supported && (
                <button type="button" className="btn btn-ghost" onClick={() => void playAloud()}>
                  {playing ? "■ Stop" : "▶ Play the hearing aloud"}
                </button>
              )}
              <button type="button" className="btn btn-brass" onClick={() => update({ step: "debrief" })}>
                See my debrief →
              </button>
            </div>
          </div>
        ) : (
          <div className="border-t border-line bg-white p-4">
            {coachOn && coach && awaitingUser && (
              <p className="mb-3 rounded-lg bg-brass-soft px-3 py-2 text-sm text-ink">
                <span className="font-bold text-brass">Coach (only you see this): </span>
                {coach}
              </p>
            )}
            {mic.error && <p className="mb-2 text-sm text-bad">{mic.error}</p>}
            <div className="flex items-end gap-2">
              {mic.supported && (
                <button
                  type="button"
                  onClick={toggleMic}
                  disabled={!awaitingUser || thinking}
                  aria-pressed={mic.listening}
                  aria-label={mic.listening ? "Stop recording" : "Answer out loud"}
                  className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-xl text-white disabled:opacity-40 ${
                    mic.listening ? "recording bg-bad" : "bg-navy hover:bg-[#1d3354]"
                  }`}
                >
                  {mic.listening ? "■" : "🎙️"}
                </button>
              )}
              <textarea
                rows={2}
                className="field flex-1 resize-none"
                placeholder={mic.supported ? "Tap the mic and answer out loud — or type here" : "Type your answer"}
                value={mic.listening ? mic.interim : draft}
                disabled={!awaitingUser || thinking}
                onChange={(e) => {
                  if (mic.listening) mic.cancel();
                  setDraft(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                aria-label="Your answer"
              />
              <button type="button" className="btn btn-primary h-12" disabled={!awaitingUser || thinking || (!draft.trim() && !exhibitId && !mic.listening)} onClick={send}>
                Answer
              </button>
            </div>
            {exhibitId && (
              <p className="mt-2 text-sm">
                📎 Presenting <strong>{state.exhibits.find((e) => e.id === exhibitId)?.label}</strong>{" "}
                <button type="button" className="text-muted underline" onClick={() => setExhibitId(undefined)}>
                  remove
                </button>
              </p>
            )}
          </div>
        )}
      </section>

      <aside className="space-y-4">
        <div className="card p-4">
          <p className="text-sm font-bold uppercase tracking-wide text-muted">Your exhibits</p>
          <p className="mt-1 text-xs text-muted">Tap one to show it to the judge with your next answer.</p>
          <ul className="mt-3 space-y-2">
            {state.exhibits
              .filter((e) => e.extraction)
              .map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    disabled={!awaitingUser}
                    onClick={() => setExhibitId(e.id === exhibitId ? undefined : e.id)}
                    className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition disabled:opacity-50 ${
                      e.id === exhibitId ? "border-navy bg-[#f3f6fb]" : "border-line hover:bg-paper-2"
                    }`}
                  >
                    <span className="block text-xs font-bold text-brass">{e.label}</span>
                    <span className="block truncate">{e.extraction?.title}</span>
                  </button>
                </li>
              ))}
          </ul>
        </div>
        <div className="card space-y-3 p-4 text-sm">
          <label className="flex items-center justify-between gap-2">
            <span>Read questions aloud</span>
            <input
              type="checkbox"
              checked={voiceOn}
              disabled={!tts.supported}
              onChange={(e) => {
                setVoiceOn(e.target.checked);
                if (!e.target.checked) tts.stopSpeaking();
              }}
            />
          </label>
          <label className="flex items-center justify-between gap-2">
            <span>Show coach tips</span>
            <input type="checkbox" checked={coachOn} onChange={(e) => setCoachOn(e.target.checked)} />
          </label>
          {!mic.supported && <p className="text-xs text-muted">Voice answers need Chrome or Edge. You can always type.</p>}
          <button
            type="button"
            className="btn btn-ghost w-full"
            disabled={state.transcript.filter((l) => l.speaker === "you").length < 2}
            onClick={() => {
              tts.stopSpeaking();
              update({ step: "debrief", hearingClosed: true });
            }}
          >
            End hearing & get debrief
          </button>
        </div>
      </aside>
    </div>
  );
}
