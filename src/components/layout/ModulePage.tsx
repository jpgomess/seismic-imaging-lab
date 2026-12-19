import { useEffect, useState, type ReactNode } from "react";
import { Check } from "lucide-react";

/** Narrative column (~780px) as specified; labs break out via LabContainer. */

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-blue-300">{children}</p>;
}

export function ChapterHeading({ index, title, goal }: { index: string; title: string; goal?: ReactNode }) {
  return (
    <div className="mx-auto mb-5 mt-16 w-full max-w-[780px]">
      <p className="font-mono text-xs tracking-widest text-slate-500">Chapter {index}</p>
      <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-white">{title}</h2>
      {goal ? <p className="mt-2 text-[15px] italic leading-relaxed text-slate-400">{goal}</p> : null}
    </div>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[780px] space-y-4 text-base leading-relaxed text-slate-300 [&_strong]:text-slate-50">
      {children}
    </div>
  );
}

/** Full-width interactive lab breakout with a subtly different background. */
export function LabContainer({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="mx-auto my-8 w-full max-w-6xl rounded-3xl bg-slate-950/70 px-4 py-5 ring-1 ring-slate-700/50 sm:px-6 sm:py-6">
      {title ? <h3 className="mb-4 font-serif text-xl font-semibold text-white">{title}</h3> : null}
      {children}
    </div>
  );
}

export interface ChapterRef {
  id: string;
  label: string;
}

/** Sticky chapter progress rail: dots fill as the reader scrolls through. */
export function ProgressTracker({ chapters }: { chapters: ChapterRef[] }) {
  const [visited, setVisited] = useState<Set<string>>(new Set([chapters[0]?.id].filter(Boolean) as string[]));
  const [current, setCurrent] = useState(chapters[0]?.id ?? "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setCurrent(e.target.id);
            setVisited((prev) => {
              if (prev.has(e.target.id)) return prev;
              const next = new Set(prev);
              next.add(e.target.id);
              return next;
            });
          }
        }
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    chapters.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [chapters]);

  return (
    <nav aria-label="Chapter progress" className="sticky top-0 z-20 -mx-5 border-b border-slate-800/80 bg-[#0f172a]/90 px-5 py-2.5 backdrop-blur sm:-mx-8 sm:px-8">
      <ol className="flex items-center gap-1 overflow-x-auto">
        {chapters.map((c, i) => {
          const done = visited.has(c.id);
          const active = current === c.id;
          return (
            <li key={c.id} className="flex shrink-0 items-center">
              <a
                href={`#${c.id}`}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  active ? "bg-blue-500 text-white" : done ? "text-blue-200 hover:bg-slate-800" : "text-slate-400 hover:bg-slate-800"
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold ${
                    done && !active ? "bg-emerald-500 text-slate-950" : active ? "bg-white/25 text-white" : "bg-slate-700 text-slate-300"
                  }`}
                >
                  {done && !active ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                <span className="hidden lg:inline">{c.label}</span>
              </a>
              {i < chapters.length - 1 ? <span className="mx-0.5 h-px w-3 bg-slate-700" /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
