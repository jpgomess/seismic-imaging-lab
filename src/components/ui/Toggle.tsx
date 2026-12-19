interface ToggleProps {
  label: string;
  checked: boolean;
  hint?: string;
  onChange: (v: boolean) => void;
}

export function Toggle({ label, checked, hint, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start justify-between gap-3 text-left"
    >
      <span>
        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</span>
        {hint ? <span className="mt-1 block text-xs leading-relaxed text-slate-500">{hint}</span> : null}
      </span>
      <span
        className={`mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
          checked ? "bg-amber-400/90" : "bg-slate-600"
        }`}
      >
        <span
          className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-4" : "translate-x-0"}`}
        />
      </span>
    </button>
  );
}
