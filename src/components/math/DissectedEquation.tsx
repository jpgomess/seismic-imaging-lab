import { useState } from "react";
import { KaTeX } from "./KaTeX";
import { Card } from "../ui/Controls";

export interface EquationTerm {
  id: string;
  name: string;
  tex: string;
  color: string;
  role: string;
}

interface DissectedEquationProps {
  terms: EquationTerm[];
  /** Joiner TeX placed between term fragments, e.g. "=" handled by caller via template. */
  build: (fragments: string[]) => string;
  defaultActive?: string;
  caption?: string;
}

/**
 * Colour-coded equation with an interactive legend: clicking a term keeps
 * it lit in its colour while the rest dims, and shows its physical role.
 */
export function DissectedEquation({ terms, build, defaultActive, caption }: DissectedEquationProps) {
  const [active, setActive] = useState(defaultActive ?? terms[0]?.id ?? "");
  const fragments = terms.map((t) => {
    const color = active === t.id ? t.color : "#5b6b82";
    return String.raw`\textcolor{${color}}{${t.tex}}`;
  });
  const activeTerm = terms.find((t) => t.id === active);
  return (
    <Card>
      <KaTeX tex={build(fragments)} display />
      {activeTerm ? (
        <p className="mt-3 rounded-xl bg-slate-800/70 px-4 py-3 text-sm leading-relaxed text-slate-300 ring-1 ring-slate-600/50">
          <strong style={{ color: activeTerm.color }}>{activeTerm.name}.</strong> {activeTerm.role}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {terms.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActive(t.id)}
            aria-pressed={active === t.id}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition-colors ${
              active === t.id ? "bg-slate-800 text-white ring-slate-400" : "bg-slate-900/60 text-slate-400 ring-slate-700/60 hover:bg-slate-800/70"
            }`}
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.color }} />
            {t.name}
          </button>
        ))}
      </div>
      {caption ? <p className="mt-3 text-sm leading-relaxed text-slate-400">{caption}</p> : null}
    </Card>
  );
}
