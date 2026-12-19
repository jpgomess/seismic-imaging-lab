import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/** Progressive-disclosure accordion for derivations and advanced detail. */
export function ExpandableSection({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="my-5 overflow-hidden rounded-2xl ring-1 ring-slate-700/60">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 bg-slate-800/60 px-5 py-3.5 text-left text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-800"
      >
        {title}
        <ChevronDown className={`h-4 w-4 shrink-0 text-blue-300 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? <div className="space-y-4 bg-slate-900/70 px-5 py-5 text-[15px] leading-relaxed text-slate-300 [&_strong]:text-slate-100">{children}</div> : null}
    </div>
  );
}
