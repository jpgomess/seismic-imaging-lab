import type { ReactNode } from "react";

export function Badge({ children, tone = "soon" }: { children: ReactNode; tone?: "soon" | "active" | "neutral" }) {
  const cls =
    tone === "active"
      ? "bg-amber-400/15 text-amber-200 ring-amber-300/30"
      : tone === "neutral"
        ? "bg-slate-700/60 text-slate-300 ring-slate-500/30"
        : "bg-slate-700/50 text-slate-400 ring-slate-500/30";
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ring-1 ring-inset ${cls}`}>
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
            className={`flex-1 px-3 py-1.5 text-xs font-medium transition-colors ${
              value === opt.value ? "bg-amber-400 text-slate-950" : "bg-slate-800/80 text-slate-300 hover:bg-slate-700/80"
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
  return (
    <section className={`rounded-2xl bg-slate-900/70 p-4 ring-1 ring-slate-700/50 sm:p-5 ${className}`}>{children}</section>
  );
}
