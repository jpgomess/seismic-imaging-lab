import { useRef, type ReactNode } from "react";

interface DepthPanelProps {
  xMax: number;
  zMax: number;
  title: string;
  /** SVG children drawn in world coordinates (viewBox = xMax × zMax). */
  children?: ReactNode;
  interactive?: boolean;
  onPointerDown?: (x: number, z: number) => void;
  onPointerMove?: (x: number, z: number) => void;
  onPointerUp?: (x: number, z: number) => void;
}

/**
 * Subsurface model panel as SVG in world coordinates (metres).
 * Draws surface line, gridlines and tick labels; labs add reflectors,
 * diffractors, rays and cones as SVG children. Pointer callbacks report
 * world (x, z) — clamp values before using them.
 */
export function DepthPanel({ xMax, zMax, title, children, interactive = false, onPointerDown, onPointerMove, onPointerUp }: DepthPanelProps) {
  const ref = useRef<SVGSVGElement>(null);
  const down = useRef(false);

  const toWorld = (e: React.PointerEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return { x: 0, z: 0 };
    return {
      x: ((e.clientX - rect.left) / rect.width) * xMax,
      z: ((e.clientY - rect.top) / rect.height) * zMax,
    };
  };
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v));

  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * xMax);
  const zTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * zMax);
  const font = Math.max(xMax, zMax) * 0.022;

  return (
    <div>
      <div className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{title}</div>
      <div className="relative w-full overflow-hidden rounded-md bg-[#0b1120] ring-1 ring-slate-700/50" style={{ aspectRatio: `${xMax} / ${zMax}` }}>
        <svg
          ref={ref}
          viewBox={`0 0 ${xMax} ${zMax}`}
          preserveAspectRatio="none"
          className={`absolute inset-0 h-full w-full ${interactive ? "cursor-crosshair touch-none" : ""}`}
          role="img"
          aria-label={title}
          onPointerDown={(e) => {
            if (!interactive || !onPointerDown) return;
            down.current = true;
            (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
            const { x, z } = toWorld(e);
            onPointerDown(clamp(x, xMax), clamp(z, zMax));
          }}
          onPointerMove={(e) => {
            if (!interactive || !down.current || !onPointerMove) return;
            const { x, z } = toWorld(e);
            onPointerMove(clamp(x, xMax), clamp(z, zMax));
          }}
          onPointerUp={(e) => {
            if (!interactive || !onPointerUp) return;
            down.current = false;
            const { x, z } = toWorld(e);
            onPointerUp(clamp(x, xMax), clamp(z, zMax));
          }}
        >
          {zTicks.map((z) => (
            <line key={`z${z}`} x1={0} y1={z} x2={xMax} y2={z} stroke="#334155" strokeWidth={z === 0 ? 4 : 1.5} opacity={z === 0 ? 1 : 0.5} />
          ))}
          {xTicks.map((x) => (
            <line key={`x${x}`} x1={x} y1={0} x2={x} y2={zMax} stroke="#334155" strokeWidth={1.5} opacity={0.5} />
          ))}
          {children}
          {xTicks.map((x) => (
            <text key={`tx${x}`} x={x} y={zMax - font * 0.7} fill="#94a3b8" fontSize={font} fontFamily="ui-monospace, monospace" textAnchor="middle">
              {Math.round(x)}
            </text>
          ))}
        </svg>
      </div>
      <p className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
        <span>position x (m) →</span>
        <span>↓ depth z (m)</span>
      </p>
    </div>
  );
}
