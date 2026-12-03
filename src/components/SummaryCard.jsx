export function SummaryCard({ label, value, hint, icon: Icon }) {
  return (
    <article className="rounded-2xl border border-line bg-white p-3.5 shadow-card">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</p>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-tint text-primary">
          <Icon size={16} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 break-words text-lg font-semibold leading-tight tracking-tight text-navy">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </article>
  );
}
