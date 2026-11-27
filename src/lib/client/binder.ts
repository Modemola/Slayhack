"use client";

import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { AppState } from "./types";
import { getJurisdiction } from "../jurisdictions";
import { calculate, money } from "../calc";

const W = 612; // US Letter
const H = 792;
const M = 56;
const NAVY = rgb(0.075, 0.137, 0.227);
const BRASS = rgb(0.54, 0.415, 0.184);
const GREY = rgb(0.37, 0.42, 0.48);

const WIN_ANSI_EXTRA = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");
/** Standard PDF fonts only cover WinAnsi; replace anything else so generation never fails. */
export function pdfSafe(s: string): string {
  return s
    .replace(/[✓✔]/g, "[x]")
    .replace(/[✕✗✘]/g, "[ ]")
    .replace(/[‹]/g, "<")
    .replace(/[›]/g, ">")
    .replace(/\t/g, "  ")
    .split("")
    .map((ch) => {
      const c = ch.charCodeAt(0);
      if (ch === "\n") return ch;
      if (c >= 32 && c < 127) return ch;
      if (c >= 160 && c <= 255) return ch;
      if (WIN_ANSI_EXTRA.has(ch)) return ch;
      return "?";
    })
    .join("");
}

const REDACT = [
  /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g, // emails
  /(\+?\d{1,2}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g, // phone numbers
];
export function redact(s: string): string {
  return REDACT.reduce((acc, re) => acc.replace(re, "[redacted]"), s);
}

class Writer {
  page!: PDFPage;
  y = 0;
  constructor(
    private doc: PDFDocument,
    private font: PDFFont,
    private bold: PDFFont,
    private serif: PDFFont,
    private footer: string,
  ) {
    this.newPage();
  }
  newPage() {
    this.page = this.doc.addPage([W, H]);
    this.y = H - M;
    this.page.drawText(pdfSafe(this.footer), { x: M, y: 28, size: 8, font: this.font, color: GREY });
  }
  ensure(h: number) {
    if (this.y - h < M) this.newPage();
  }
  lines(text: string, size: number, font: PDFFont, width = W - 2 * M): string[] {
    const out: string[] = [];
    for (const para of pdfSafe(text).split("\n")) {
      const words = para.split(/\s+/);
      let line = "";
      for (const w of words) {
        const t = line ? `${line} ${w}` : w;
        if (font.widthOfTextAtSize(t, size) > width && line) {
          out.push(line);
          line = w;
        } else line = t;
      }
      out.push(line);
    }
    return out;
  }
  text(text: string, opts: { size?: number; font?: "sans" | "bold" | "serif"; color?: ReturnType<typeof rgb>; indent?: number; gap?: number } = {}) {
    const size = opts.size ?? 10.5;
    const font = opts.font === "bold" ? this.bold : opts.font === "serif" ? this.serif : this.font;
    const indent = opts.indent ?? 0;
    for (const l of this.lines(text, size, font, W - 2 * M - indent)) {
      this.ensure(size * 1.45);
      this.page.drawText(l, { x: M + indent, y: this.y - size, size, font, color: opts.color ?? NAVY });
      this.y -= size * 1.45;
    }
    this.y -= opts.gap ?? 4;
  }
  heading(t: string) {
    this.ensure(40);
    this.y -= 8;
    this.page.drawText(pdfSafe(t), { x: M, y: this.y - 16, size: 16, font: this.serif, color: NAVY });
    this.y -= 22;
    this.page.drawLine({ start: { x: M, y: this.y }, end: { x: W - M, y: this.y }, thickness: 1, color: BRASS });
    this.y -= 10;
  }
  row(left: string, right: string, bold = false) {
    const f = bold ? this.bold : this.font;
    const leftLines = this.lines(left, 10.5, f, W - 2 * M - 120);
    this.ensure(leftLines.length * 15 + 4);
    leftLines.forEach((l, i) => {
      this.page.drawText(l, { x: M, y: this.y - 10.5 - i * 15, size: 10.5, font: f, color: NAVY });
    });
    const r = pdfSafe(right);
    this.page.drawText(r, { x: W - M - f.widthOfTextAtSize(r, 10.5), y: this.y - 10.5, size: 10.5, font: f, color: NAVY });
    this.y -= leftLines.length * 15 + 4;
  }
}

export async function buildBinder(state: AppState, opts: { redactContacts: boolean }): Promise<Uint8Array> {
  const j = getJurisdiction(state.jurisdictionId);
  const a = state.analysis!;
  const n = state.numbers!;
  const calc = calculate(state.jurisdictionId, n, state.deductions);
  const clean = (s: string) => (opts.redactContacts ? redact(s) : s);

  const doc = await PDFDocument.create();
  doc.setTitle(`Hearing binder — ${a.caseTitle}`);
  doc.setCreator("CourtReady");
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const serif = await doc.embedFont(StandardFonts.TimesRomanBold);
  const today = new Date().toISOString().slice(0, 10);
  const w = new Writer(doc, font, bold, serif, `Prepared ${today} with CourtReady — preparation aid, not legal advice. Verify all law against official sources.`);

  // Cover
  w.y -= 120;
  w.text("SMALL CLAIMS HEARING BINDER", { size: 11, font: "bold", color: BRASS });
  w.text(clean(a.caseTitle), { size: 26, font: "serif", gap: 12 });
  w.text(`${j.claimName} — ${j.name}`, { size: 12 });
  w.text(j.court, { size: 12, color: GREY, gap: 24 });
  w.row("Claimant (tenant)", clean(n.tenantName ?? "—"));
  w.row("Defendant (landlord)", clean(n.landlordName ?? "—"));
  w.row("Amount claimed", money(calc.baseClaim, calc.currency), true);
  if (calc.penaltyMax > 0) w.row("Plus statutory penalty (court's discretion), up to", money(calc.penaltyMax, calc.currency));
  w.y -= 20;
  w.text("Contents: 1. Case summary  2. Damages  3. Timeline  4. Legal elements & law  5. Hearing notes  6. Exhibits", { size: 10, color: GREY });

  // 1 Summary
  w.newPage();
  w.heading("1. Case summary");
  w.text(clean(a.summary.filter((s) => s.status !== "blocked").map((s) => s.text).join(" ")), { font: "serif", size: 12 });

  // 2 Damages
  w.heading("2. Damages calculation");
  for (const l of calc.lines) {
    const cites = l.provisionIds.map((p) => j.provisions.find((x) => x.id === p)?.cite).filter(Boolean).join("; ");
    w.row(`${l.label}${l.note ? ` (${l.note})` : ""}${cites ? ` — ${cites}` : ""}`, l.amount != null ? money(l.amount, calc.currency) : "");
  }
  w.y -= 6;
  w.row("Total claimed (excluding discretionary penalty)", money(calc.baseClaim, calc.currency), true);
  for (const x of calc.warnings) w.text(`Note: ${x}`, { size: 9, color: GREY });

  // 3 Timeline
  w.heading("3. Timeline of events");
  const facts = state.facts.filter((f) => f.state === "confirmed").sort((x, y) => (x.date ?? "9999").localeCompare(y.date ?? "9999"));
  for (const f of facts) {
    const ex = state.exhibits.find((e) => e.id === f.exhibitId);
    w.text(`${f.date ?? "Undated"}  —  ${clean(f.description)}  [${ex?.label ?? f.exhibitId}]`, { size: 10.5 });
  }

  // 4 Elements and law
  w.heading("4. What must be proven, and the law");
  for (const el of j.elements) {
    const r = a.elements.find((e) => e.elementId === el.id);
    w.text(`${el.title} — ${r ? r.status.replace("_", " ").toUpperCase() : "NOT ASSESSED"}`, { font: "bold", size: 11 });
    if (r) w.text(clean(r.analysis.filter((s) => s.status !== "blocked").map((s) => s.text).join(" ")), { size: 10, indent: 12 });
  }
  w.y -= 6;
  w.text("Relevant law (verbatim):", { font: "bold", size: 11 });
  for (const p of j.provisions) {
    w.text(p.cite, { font: "bold", size: 9.5, indent: 12, gap: 0 });
    w.text(p.text, { size: 9, indent: 12, color: GREY });
  }
  for (const s of j.sources) w.text(`Source: ${s.title} — ${s.url}. ${s.versionNote}`, { size: 8, color: GREY });

  // 5 Hearing notes
  w.heading("5. Hearing notes");
  w.text("Opening (say this first):", { font: "bold" });
  w.text(
    `Your Honor, I'm ${clean(n.tenantName ?? "the tenant")}. I'm asking for ${money(calc.baseClaim, calc.currency)} — my security deposit that ${clean(n.landlordName ?? "the landlord")} kept.` +
      (calc.deadlineMissed ? ` I moved out on ${n.moveOutDate}, and the landlord did not return the deposit or an itemized statement within the legal deadline of ${calc.deadline}.` : "") +
      " I've organised my evidence as numbered exhibits.",
    { font: "serif", size: 12, indent: 12 },
  );
  if (state.debrief) {
    w.text("Strong answers to prepare:", { font: "bold" });
    for (const im of state.debrief.improvements) {
      w.text(`Q: ${clean(im.question)}`, { size: 10, indent: 12, gap: 0 });
      w.text(`A: ${clean(im.betterAnswer.filter((s) => s.status !== "blocked").map((s) => s.text).join(" "))}`, { size: 10, indent: 12 });
    }
    w.text("Bring to court:", { font: "bold" });
    for (const b of state.debrief.bringToCourt) w.text(`[ ]  ${clean(b)}`, { size: 10, indent: 12, gap: 0 });
    w.y -= 6;
  }
  w.text("Landlord's likely arguments and your responses:", { font: "bold" });
  for (const d of a.landlordDefenses) {
    w.text(`"${clean(d.defense)}"`, { size: 10, indent: 12, gap: 0 });
    w.text(`Response: ${clean(d.response.filter((s) => s.status !== "blocked").map((s) => s.text).join(" "))}`, { size: 10, indent: 24 });
  }

  // 6 Exhibits
  w.heading("6. Exhibit index");
  const exhibits = state.exhibits.filter((e) => e.extraction);
  for (const e of exhibits) w.row(`${e.label}: ${clean(e.extraction!.title)}`, e.fileName.slice(0, 28));

  for (const e of exhibits) {
    if (e.mediaType === "application/pdf") {
      try {
        const src = await PDFDocument.load(Uint8Array.from(atob(e.data), (c) => c.charCodeAt(0)));
        const pages = await doc.copyPages(src, src.getPageIndices());
        pages.forEach((p, i) => {
          doc.addPage(p);
          const { width, height } = p.getSize();
          p.drawRectangle({ x: width - 150, y: height - 34, width: 140, height: 24, color: rgb(1, 1, 1), borderColor: BRASS, borderWidth: 1 });
          p.drawText(pdfSafe(`${e.label}${pages.length > 1 ? ` (${i + 1}/${pages.length})` : ""}`), { x: width - 144, y: height - 26, size: 11, font: bold, color: NAVY });
        });
        continue;
      } catch {
        /* fall through to transcript page */
      }
    }
    if (e.mediaType.startsWith("image/")) {
      const page = doc.addPage([W, H]);
      page.drawText(pdfSafe(e.label.toUpperCase()), { x: M, y: H - M, size: 14, font: serif, color: NAVY });
      page.drawText(pdfSafe(clean(e.extraction!.title)), { x: M, y: H - M - 18, size: 10, font, color: GREY });
      const bytes = Uint8Array.from(atob(e.data), (c) => c.charCodeAt(0));
      const img = e.mediaType === "image/png" ? await doc.embedPng(bytes) : await doc.embedJpg(bytes).catch(() => doc.embedPng(bytes));
      const maxW = W - 2 * M;
      const maxH = H - 2 * M - 40;
      const s = Math.min(maxW / img.width, maxH / img.height, 1);
      page.drawImage(img, { x: M + (maxW - img.width * s) / 2, y: H - M - 40 - img.height * s, width: img.width * s, height: img.height * s });
    } else {
      // Text files (or PDFs that failed to load) are printed as their transcript.
      const ww = new Writer(doc, font, bold, serif, `${e.label} — transcript`);
      ww.text(e.label.toUpperCase(), { size: 14, font: "serif", gap: 0 });
      ww.text(clean(e.extraction!.title), { size: 10, color: GREY, gap: 10 });
      ww.text(clean(e.extraction!.transcript), { size: 10 });
    }
  }

  return doc.save();
}
