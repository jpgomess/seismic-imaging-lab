import type { ReactNode } from "react";

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "soon" | "live" | "neutral" | "success" | "warning" }) {
  const cls = {
    live: "bg-blue-400/15 text-blue-200 ring-blue-300/30",
    success: "bg-emerald-400/15 text-emerald-200 ring-emerald-300/30",
    warning: "bg-rose-400/15 text-rose-200 ring-rose-300/30",
    neutral: "bg-slate-700/60 text-slate-300 ring-slate-500/30",
    soon: "bg-slate-700/50 text-slate-400 ring-slate-500/30",
  }[tone];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ring-1 ring-inset ${cls}`}>
      {children}
    </span>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}

export function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <div>
      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</div>
      <div className="flex overflow-hidden rounded-lg ring-1 ring-slate-600/60">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={value === opt.value}
            className={`flex-1 px-3 py-1.5 text-xs font-medium transition-colors ${
              value === opt.value ? "bg-blue-500 text-white" : "bg-slate-800/80 text-slate-300 hover:bg-slate-700/80"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl bg-slate-900/70 p-4 ring-1 ring-slate-700/50 sm:p-5 ${className}`}>{children}</section>;
}
