interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  format?: (v: number) => string;
  hint?: string;
  onChange: (v: number) => void;
}

export function Slider({ label, value, min, max, step, unit, format, hint, onChange }: SliderProps) {
  const display = format ? format(value) : Number.isInteger(step) ? String(value) : value.toFixed(2);
  return (
    <label className="block select-none">
      <span className="mb-1 flex items-baseline justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</span>
        <span className="font-mono text-sm text-amber-200">
          {display}
          {unit ? <span className="ml-1 text-[11px] text-slate-400">{unit}</span> : null}
        </span>
      </span>
      <input
        type="range"
        className="seis-slider w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint ? <span className="mt-1 block text-xs leading-relaxed text-slate-500">{hint}</span> : null}
    </label>
  );
}
