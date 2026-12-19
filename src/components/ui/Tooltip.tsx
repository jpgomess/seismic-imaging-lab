import type { ReactNode } from "react";
import { GLOSSARY } from "../../data/glossary";

/**
 * Glossary term: dotted underline + hover/focus popup with the one-sentence
 * definition, a colour dot (mini visual) and a link to the deep-dive chapter.
 */
export function Term({ id, children }: { id: string; children?: ReactNode }) {
  const entry = GLOSSARY[id];
  if (!entry) return <>{children}</>;
  return (
    <span className="group relative inline-block" tabIndex={0} aria-label={`${entry.term}: ${entry.definition}`}>
      <span className="cursor-help border-b border-dotted border-blue-300/70 text-slate-100">{children ?? entry.term}</span>
      <span className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-60 -translate-x-1/2 rounded-xl bg-slate-800 px-3.5 py-3 opacity-0 shadow-xl ring-1 ring-slate-600/70 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 group-focus:opacity-100">
        <span className="flex items-center gap-2 text-sm font-semibold text-white">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.accent }} />
          {entry.term}
        </span>
        <span className="mt-1 block text-xs leading-relaxed text-slate-300">{entry.definition}</span>
        <span className="mt-1.5 block text-[11px] font-medium text-blue-300">Explained in depth in Chapter {entry.chapter.replace("ch", "")} ↓</span>
        <span className="absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1 rotate-45 bg-slate-800" />
      </span>
    </span>
  );
}
