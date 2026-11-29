import Link from "next/link";
import { Logo } from "@/components/Logo";

const STATS = [
  {
    n: "5.1B",
    t: "people worldwide lack meaningful access to justice",
    src: "World Justice Project, Measuring the Justice Gap",
    href: "https://worldjusticeproject.org/measuring-justice-gap-0",
  },
  {
    n: "92%",
    t: "of low-income Americans' serious civil legal problems get no or not enough legal help",
    src: "Legal Services Corporation, The Justice Gap (2022)",
    href: "https://justicegap.lsc.gov/resource/executive-summary",
  },
  {
    n: "17–33%",
    t: "hallucination rate of leading legal AI research tools in a Stanford study",
    src: "Magesh et al., Stanford, \"Hallucination-Free?\"",
    href: "https://arxiv.org/abs/2405.20362",
  },
];

const STEPS = [
  { k: "01", t: "Drop in your evidence", d: "Screenshots, emails, the lease, photos. Claude reads every page and pulls out dated facts — each tied to the exact words it came from." },
  { k: "02", t: "Get a cited case file", d: "Your facts are checked against the legal elements you must prove. Gaps are flagged. Money and deadlines are computed by code, not guessed." },
  { k: "03", t: "Rehearse out loud", d: "An AI judge questions you on your weak spots while the landlord pushes back. Present exhibits mid-hearing. Practice in 11 languages." },
  { k: "04", t: "Walk in ready", d: "A scored debrief, stronger answers to say, and a printable court binder with the law quoted word-for-word and every exhibit numbered." },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <Logo />
        <nav className="flex items-center gap-2">
          <Link href="/proof" className="btn btn-ghost hidden sm:inline-flex">
            Proof
          </Link>
          <Link href="/prepare" className="btn btn-primary">
            Start preparing
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-8 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-brass">Free · private · grounded in the actual law</p>
            <h1 className="mt-3 font-serif text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              Your first day in court shouldn&apos;t be your first rehearsal.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-2">
              Landlord kept your deposit? CourtReady turns your own texts, emails and photos into a cited case file — then lets you
              practise the hearing out loud with an AI judge, before the real one.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/prepare" className="btn btn-brass px-6 py-3 text-base">
                Prepare my case →
              </Link>
              <a href="#how" className="btn btn-ghost px-6 py-3 text-base">
                How it works
              </a>
            </div>
            <p className="mt-4 text-sm text-muted">California & England deposit claims today. Not legal advice — a way to walk in prepared.</p>
          </div>

          {/* Courtroom preview */}
          <div className="card overflow-hidden shadow-xl" aria-hidden>
            <div className="flex items-center justify-between bg-navy px-5 py-3 text-white">
              <span className="font-serif font-bold">Practice hearing</span>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs">🎙️ live</span>
            </div>
            <div className="space-y-3 p-5 text-sm">
              <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-line bg-white px-4 py-3">
                <p className="text-[0.7rem] font-bold uppercase tracking-widest text-brass">Judge</p>
                <p className="mt-1">You say you moved out on August 31st. Did you give the landlord a forwarding address — and do you have that in writing?</p>
              </div>
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-navy px-4 py-3 text-white">
                <p className="text-[0.7rem] font-bold uppercase tracking-widest text-[#e8d3a8]">You</p>
                <p className="mt-1">Yes, I texted it the same day. That&apos;s Exhibit 4.</p>
                <p className="mt-2 inline-flex rounded-md bg-white/15 px-2 py-0.5 text-xs font-semibold">📎 Presented Exhibit 4: Texts, Aug 31</p>
              </div>
              <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-[#e3d6bb] bg-[#fbf6ea] px-4 py-3">
                <p className="text-[0.7rem] font-bold uppercase tracking-widest text-brass">Landlord</p>
                <p className="mt-1">Your Honor, the carpet had to be fully replaced. That&apos;s not normal wear and tear.</p>
              </div>
              <p className="rounded-lg bg-brass-soft px-3 py-2 text-ink">
                <span className="font-bold text-brass">Coach: </span>Point to Exhibit 3 — your move-in checklist already noted the stain.
              </p>
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-white">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 md:grid-cols-3">
            {STATS.map((s) => (
              <div key={s.n}>
                <p className="font-serif text-4xl font-bold text-navy">{s.n}</p>
                <p className="mt-1 text-ink-2">{s.t}</p>
                <a href={s.href} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-muted underline">
                  {s.src} ↗
                </a>
              </div>
            ))}
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-serif text-3xl font-bold">How it works</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.k} className="card p-5">
                <p className="font-serif text-3xl font-bold text-brass">{s.k}</p>
                <p className="mt-2 font-semibold">{s.t}</p>
                <p className="mt-1 text-sm text-ink-2">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-navy text-white">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-2">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#e8d3a8]">Responsible by design</p>
              <h2 className="mt-2 font-serif text-3xl font-bold">No citation, no claim.</h2>
              <p className="mt-4 text-white/80">
                Legal AI that sounds confident and is wrong can cost someone their case. So every sentence CourtReady writes about your
                facts or the law must cite the statute text or your own evidence — and software, not the AI, checks that every quote
                really exists. Anything unverifiable is blocked and shown to you as unverified.
              </p>
              <Link href="/proof" className="mt-5 inline-flex rounded-lg bg-white px-4 py-2 font-semibold text-navy hover:bg-[#f3ede0]">
                See it run live on the proof page →
              </Link>
              <ul className="mt-6 space-y-2 text-white/85">
                <li>⚖️ Law packs quote official statute text verbatim, with sources and version notes.</li>
                <li>🧮 Money and deadlines are computed by deterministic code you can check.</li>
                <li>🙋 You confirm every fact before it&apos;s used. The AI never files anything.</li>
                <li>🔒 Nothing is stored. Close the tab and it&apos;s gone. One click deletes everything.</li>
                <li>🧭 Evictions, discrimination and safety issues are routed to free legal aid.</li>
              </ul>
            </div>
            <div className="card self-center p-5 text-ink" aria-hidden>
              <p className="text-xs font-bold uppercase tracking-widest text-muted">Grounding check, live</p>
              <p className="mt-3 text-sm leading-relaxed">
                The landlord had to return the deposit or send an itemized statement within 21 calendar days of move-out.
                <span className="ml-1 rounded-md bg-brass-soft px-1.5 py-0.5 text-[0.7rem] font-semibold text-brass">§ 1950.5(g)(1)</span>
                <span className="ml-1 rounded-md bg-[#e6edf8] px-1.5 py-0.5 text-[0.7rem] font-semibold text-[#23467f]">Ex. 5</span>
              </p>
              <p className="mt-3 rounded bg-bad-soft px-2 py-1 text-sm text-bad">
                <span className="line-through">You will automatically receive triple damages.</span>{" "}
                <span className="text-[0.7rem] font-bold uppercase">⛔ blocked: no verifiable source</span>
              </p>
              <p className="mt-4 inline-flex rounded-full border border-ok/30 bg-ok-soft px-3 py-1 text-xs font-semibold text-ok">
                🛡️ Grounding check: 14/15 claims verified · 1 blocked
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 text-center">
          <h2 className="font-serif text-3xl font-bold">Walk in knowing what the judge will ask.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-ink-2">Try the fictional sample case in under a minute — no sign-up, nothing saved.</p>
          <Link href="/prepare" className="btn btn-brass mt-6 px-6 py-3 text-base">
            Start preparing →
          </Link>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-8 text-xs text-muted">
          CourtReady is a preparation and education tool. It is not a law firm and does not provide legal advice. Built for SLAY HACKS
          2026 with Claude.
        </div>
      </footer>
    </div>
  );
}
