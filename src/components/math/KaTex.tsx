import katex from "katex";
import { useMemo } from "react";

interface KaTexProps {
  tex: string;
  display?: boolean;
  className?: string;
}

/** Thin KaTeX wrapper (renderToString + dangerouslySetInnerHTML of trusted output). */
export function KaTex({ tex, display = false, className = "" }: KaTexProps) {
  const html = useMemo(
    () => katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: false }),
    [tex, display],
  );
  return (
    <span
      className={display ? `block overflow-x-auto py-1 ${className}` : className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
