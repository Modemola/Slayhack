"use client";

import { getJurisdiction } from "@/lib/jurisdictions";

export function LegalAidCallout({ jurisdictionId, reasons, tone = "warn" }: { jurisdictionId: "CA" | "EW"; reasons: string[]; tone?: "warn" | "info" }) {
  const j = getJurisdiction(jurisdictionId);
  return (
    <div
      role="note"
      className={`rounded-2xl border p-4 ${tone === "warn" ? "border-warn/30 bg-warn-soft" : "border-line bg-paper-2"}`}
    >
      <p className="font-semibold text-ink">
        {tone === "warn" ? "This may need a real lawyer or legal aid" : "Free help is available"}
      </p>
      {reasons.length > 0 && (
        <ul className="mt-1 list-disc pl-5 text-sm text-ink-2">
          {reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-sm text-ink-2">
        CourtReady only helps you <em>prepare</em> for a simple deposit claim. It is not legal advice. These services are free:
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {j.legalAid.map((l) => (
          <li key={l.url}>
            <a
              href={l.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-full border border-line bg-white px-3 py-1 text-sm font-semibold text-[#23467f] hover:bg-paper-2"
              title={l.note}
            >
              {l.name} ↗
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
