import type { ReactNode } from "react";
import { BriefcaseBusiness } from "lucide-react";

/** Editorial primitives for the interleaved-narrative module structure. */

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300/90">{children}</p>;
}

export function SectionHeading({ index, title, intro }: { index: string; title: string; intro?: ReactNode }) {
  return (
    <div className="mt-14 mb-5">
      <p className="font-mono text-xs tracking-widest text-slate-500">{index}</p>
      <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-slate-50 sm:text-[28px]">{title}</h2>
      {intro ? <div className="mt-3 max-w-[68ch] text-[15px] leading-relaxed text-slate-300">{intro}</div> : null}
    </div>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return <div className="max-w-[68ch] space-y-4 text-[15px] leading-relaxed text-slate-300 [&_strong]:text-slate-100">{children}</div>;
}

/** "In the Meeting" closing block: jargon, trade-offs, failure modes, QC. */
export function InTheMeeting({ children }: { children: ReactNode }) {
  return (
    <section className="mt-16 overflow-hidden rounded-2xl ring-1 ring-amber-300/25">
      <header className="flex items-center gap-2.5 bg-amber-400/10 px-5 py-3.5">
        <BriefcaseBusiness className="h-4.5 w-4.5 text-amber-300" />
        <h2 className="font-serif text-lg font-semibold text-amber-100">In the Meeting</h2>
        <span className="ml-auto hidden text-[11px] uppercase tracking-[0.16em] text-amber-200/60 sm:block">Industry practice · QC</span>
      </header>
      <div className="space-y-4 bg-slate-900/80 px-5 py-5 text-[15px] leading-relaxed text-slate-300 [&_strong]:text-slate-100">{children}</div>
    </section>
  );
}

export function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="rounded-xl bg-slate-800/50 px-4 py-3.5 ring-1 ring-slate-700/60">
      {title ? <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-200/90">{title}</p> : null}
      <div className="text-sm leading-relaxed text-slate-300">{children}</div>
    </aside>
  );
}
