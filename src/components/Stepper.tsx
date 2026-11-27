"use client";

import type { Step } from "@/lib/client/types";

const STEPS: { id: Step; label: string }[] = [
  { id: "start", label: "Your case" },
  { id: "evidence", label: "Evidence" },
  { id: "case", label: "Case file" },
  { id: "hearing", label: "Practice hearing" },
  { id: "debrief", label: "Debrief & binder" },
];

export function Stepper({ current, reachable, onGo }: { current: Step; reachable: Set<Step>; onGo: (s: Step) => void }) {
  const idx = STEPS.findIndex((s) => s.id === current);
  return (
    <nav aria-label="Progress" className="w-full overflow-x-auto">
      <ol className="flex min-w-max items-center gap-1 sm:gap-2">
        {STEPS.map((s, i) => {
          const done = i < idx;
          const active = i === idx;
          const can = reachable.has(s.id);
          return (
            <li key={s.id} className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                disabled={!can}
                onClick={() => onGo(s.id)}
                aria-current={active ? "step" : undefined}
                className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                  active ? "bg-navy text-white" : done ? "bg-brass-soft text-brass" : "text-muted"
                } ${can && !active ? "hover:bg-paper-2" : ""} disabled:cursor-default`}
              >
                <span
                  className={`grid h-5 w-5 place-items-center rounded-full text-[0.7rem] ${
                    active ? "bg-white text-navy" : done ? "bg-brass text-white" : "border border-line"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span className="hidden sm:inline">{s.label}</span>
              </button>
              {i < STEPS.length - 1 && <span className="h-px w-4 bg-line sm:w-8" aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
