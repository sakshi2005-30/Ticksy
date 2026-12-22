export default function MetricCard({ label, value, detail, accent = "sage" }) {
  const dotColors = {
    sage: "bg-sage",
    teal: "bg-teal",
    olive: "bg-olive",
  };

  return (
    <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
      <div className="flex items-center gap-2">
        <span
          className={`h-1.5 w-1.5 rounded-full ${dotColors[accent] || dotColors.sage}`}
          aria-hidden="true"
        />
        <span className="text-xs font-medium text-muted">{label}</span>
      </div>
      <p className="mt-3 text-[28px] font-medium leading-none tracking-[-0.02em] tabular-nums text-ink">
        {value}
      </p>
      {detail && <p className="mt-2 text-xs text-muted">{detail}</p>}
    </div>
  );
}
