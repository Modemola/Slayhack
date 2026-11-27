export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
        <rect width="32" height="32" rx="8" fill={light ? "#ffffff" : "#13233a"} />
        <path d="M16 6v19M10 25h12" stroke={light ? "#13233a" : "#e8d3a8"} strokeWidth="2" strokeLinecap="round" />
        <path d="M7 11h18" stroke={light ? "#13233a" : "#e8d3a8"} strokeWidth="2" strokeLinecap="round" />
        <path d="M9 11l-3 7h6zM23 11l-3 7h6z" fill="none" stroke={light ? "#13233a" : "#e8d3a8"} strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      <span className={`font-serif text-xl font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>CourtReady</span>
    </span>
  );
}
