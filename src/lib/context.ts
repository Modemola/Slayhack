import "server-only";
import type { Jurisdiction } from "./jurisdictions";
import type { GroundingContext } from "./grounding";
import type { CaseFileInputT, TranscriptInputT } from "./requests";

/** Escape user-supplied text so it can't close our XML-ish evidence tags. */
export function esc(s: string): string {
  return s.replace(/</g, "‹").replace(/>/g, "›");
}

export function exhibitsBlock(exhibits: { id: string; label: string; title: string; transcript: string }[]): string {
  return exhibits
    .map((e) => `<exhibit id="${e.id}" label="${esc(e.label)}" title="${esc(e.title)}">\n${esc(e.transcript)}\n</exhibit>`)
    .join("\n");
}

export function groundingContext(
  j: Jurisdiction,
  exhibits: { id: string; transcript: string }[],
): GroundingContext {
  return {
    provisions: new Map(j.provisions.map((p) => [p.id, { text: p.text }])),
    exhibits: new Map(exhibits.map((e) => [e.id, { transcript: e.transcript }])),
  };
}

export function caseFileBlock(cf: CaseFileInputT): string {
  const facts = cf.facts
    .map((f) => `- [${f.id}] ${f.date ?? "undated"} (${f.exhibitId}): ${esc(f.description)}`)
    .join("\n");
  const elements = cf.elements
    .map((e) => `- ${e.elementId}: ${e.status}${e.gap ? ` — gap: ${esc(e.gap)}` : ""}`)
    .join("\n");
  return `<case_file>
<summary>${esc(cf.summary)}</summary>
<key_numbers>${esc(cf.numbersText)}</key_numbers>
<element_status>
${elements}
</element_status>
<confirmed_facts>
${facts}
</confirmed_facts>
<landlord_defenses>
${cf.defenses.map((d) => `- ${esc(d)}`).join("\n")}
</landlord_defenses>
</case_file>
<evidence>
${exhibitsBlock(cf.exhibits)}
</evidence>`;
}

export function transcriptBlock(t: TranscriptInputT): string {
  if (t.length === 0) return "<transcript>(hearing has not started)</transcript>";
  return `<transcript>\n${t
    .map((l) => {
      const who = l.speaker === "you" ? "TENANT (user)" : l.speaker.toUpperCase();
      return `${who}: ${esc(l.text)}${l.exhibitId ? ` [presents ${l.exhibitId}]` : ""}`;
    })
    .join("\n")}\n</transcript>`;
}
