interface Props {
  label: string;
  value: string;
  sub?: string;
}

export default function SummaryCard({ label, value, sub }: Props) {
  return (
    <div className="glass glass-hover rounded-2xl p-6 glow-sm">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
        {label}
      </p>
      <p className="mt-3 text-2xl font-bold tabular-nums text-slate-50">{value}</p>
      {sub && <p className="mt-2 text-xs leading-relaxed text-slate-400">{sub}</p>}
    </div>
  );
}
