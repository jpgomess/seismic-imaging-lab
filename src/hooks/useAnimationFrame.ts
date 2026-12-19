import { useEffect, useRef } from "react";

/**
 * requestAnimationFrame loop. `callback(dtMs)` runs each frame while
 * `running`; the loop cancels itself on unmount or when running flips false.
 */
export function useAnimationFrame(callback: (dtMs: number) => void, running: boolean): void {
  const cbRef = useRef(callback);
  cbRef.current = callback;
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last: number | null = null;
    const step = (ts: number) => {
      if (last !== null) cbRef.current(ts - last);
      last = ts;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [running]);
}
