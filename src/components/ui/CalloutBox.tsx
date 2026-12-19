import type { ReactNode } from "react";
import { BriefcaseBusiness } from "lucide-react";

/** Amber “In Practice…” callout — the theory→industry bridge after each block. */
export function CalloutBox({ children }: { children: ReactNode }) {
  return (
    <aside className="my-6 rounded-r-2xl border-l-4 border-amber-400 bg-amber-400/[0.07] px-5 py-4">
      <p className="mb-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">
        <BriefcaseBusiness className="h-4 w-4" /> In Practice…
      </p>
      <div className="text-[15px] leading-relaxed text-slate-200 [&_strong]:text-white">{children}</div>
    </aside>
  );
}
