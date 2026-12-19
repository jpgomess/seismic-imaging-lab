import katex from "katex";
import { useMemo } from "react";

interface KaTeXProps {
  tex: string;
  display?: boolean;
  className?: string;
}

/** Memoised KaTeX wrapper. */
export function KaTeX({ tex, display = false, className = "" }: KaTeXProps) {
  const html = useMemo(
    () => katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: false }),
    [tex, display],
  );
  return <span className={display ? `block overflow-x-auto py-1 ${className}` : className} dangerouslySetInnerHTML={{ __html: html }} />;
}
