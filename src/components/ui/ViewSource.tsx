import { useState } from "react";
import { Code2, X } from "lucide-react";

/** “View source” button + modal showing the lab's core physics with didactic comments. */
export function ViewSource({ code, title = "Core physics" }: { code: string; title?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 ring-1 ring-slate-600/60 transition-colors hover:bg-slate-700"
      >
        <Code2 className="h-3.5 w-3.5" /> View source
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4" role="dialog" aria-modal="true" aria-label={`${title} source code`} onClick={() => setOpen(false)}>
          <div className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-slate-600/70" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-700/60 px-5 py-3">
              <p className="text-sm font-semibold text-slate-100">{title} — `src/physics/`</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close source view" className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <pre className="max-h-[calc(85vh-52px)] overflow-auto px-5 py-4 font-mono text-xs leading-relaxed text-slate-300">{code}</pre>
          </div>
        </div>
      ) : null}
    </>
  );
}
