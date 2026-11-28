"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Minimal typings for the Web Speech API (not in TS's DOM lib). */
interface SRAlternative { transcript: string }
interface SRResult { isFinal: boolean; 0: SRAlternative; length: number }
interface SREvent { resultIndex: number; results: { length: number; [i: number]: SRResult } }
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type SRCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SRCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function useSpeechInput(lang: string) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const finalRef = useRef("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection runs client-side only
    setSupported(getRecognitionCtor() !== null);
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    setError(null);
    finalRef.current = "";
    setInterim("");
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalRef.current += r[0].transcript + " ";
        else live += r[0].transcript;
      }
      setInterim((finalRef.current + live).trim());
    };
    rec.onerror = (e) => {
      if (e.error !== "aborted" && e.error !== "no-speech") setError(e.error === "not-allowed" ? "Microphone permission was denied." : `Speech error: ${e.error}`);
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  }, [lang]);

  /** Stop listening and return the full recognised text. */
  const stop = useCallback((): string => {
    recRef.current?.stop();
    setListening(false);
    return (finalRef.current || interim).trim();
  }, [interim]);

  const cancel = useCallback(() => {
    recRef.current?.abort();
    setListening(false);
    setInterim("");
    finalRef.current = "";
  }, []);

  return { supported, listening, interim, error, start, stop, cancel, setInterim };
}

/** Text-to-speech with distinct voices for the judge and the landlord. */
export function useSpeechOutput(lang: string) {
  const [speaking, setSpeaking] = useState<null | "judge" | "landlord" | "you">(null);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection runs client-side only
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
  }, []);

  const speak = useCallback(
    (text: string, who: "judge" | "landlord" | "you"): Promise<void> =>
      new Promise((resolve) => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) return resolve();
        const synth = window.speechSynthesis;
        synth.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang;
        const base = lang.split("-")[0];
        const voices = synth.getVoices().filter((v) => v.lang === lang || v.lang.startsWith(base));
        const idx = who === "judge" ? 0 : who === "landlord" ? 1 : 2;
        if (voices.length) u.voice = voices[Math.min(idx, voices.length - 1)];
        u.rate = who === "judge" ? 0.97 : 1.05;
        u.pitch = who === "judge" ? 0.9 : who === "landlord" ? 1.1 : 1.25;
        u.onend = () => {
          setSpeaking(null);
          resolve();
        };
        u.onerror = () => {
          setSpeaking(null);
          resolve();
        };
        setSpeaking(who);
        synth.speak(u);
      }),
    [lang],
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(null);
  }, []);

  return { supported, speaking, speak, stopSpeaking };
}
