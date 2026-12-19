import { useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { DepthPanel } from "../../../components/seismic/DepthPanel";
import { ViewSource } from "../../../components/ui/ViewSource";
import { useAnimationFrame } from "../../../hooks/useAnimationFrame";
import { DOMAIN } from "../shared";

interface ScatterPoint {
  x: number;
  z: number;
}

const INITIAL: ScatterPoint[] = Array.from({ length: 11 }, (_, i) => ({
  x: 300 + i * 140,
  z: 600 + i * 18,
}));

const Z_MAX = 1000;
const T_END = 0.85; // seconds of exploding-reflector time
const RECEIVERS = Array.from({ length: 81 }, (_, i) => i * 25);

const CORE_CODE = `// src/physics/traveltime.ts — one-way exploding-reflector time
t_i(xs) = sqrt((xs - xi)^2 + zi^2) / v
// A surface receiver "lights up" when the expanding wavefront from
// reflector point i reaches it:  v * t >= dist(point_i, receiver).`;

export function HuygensWavefronts() {
  const [points, setPoints] = useState<ScatterPoint[]>(INITIAL);
  const [playing, setPlaying] = useState(false);
  const [tAnim, setTAnim] = useState(0);
  const dragIdx = useRef<number | null>(null);

  useAnimationFrame((dt) => {
    setTAnim((t) => {
      const next = t + dt / 1000;
      return next > T_END ? 0 : next;
    });
  }, playing);

  const radius = DOMAIN.vTrue * tAnim;
  const polyline = useMemo(
    () => points.map((p) => `${p.x},${p.z}`).join(" "),
    [points],
  );

  const handleDown = (x: number, z: number) => {
    let best = -1;
    let bestD = Infinity;
    points.forEach((p, i) => {
      const d = Math.hypot(x - p.x, z - p.z);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    if (best >= 0 && bestD < 90) {
      dragIdx.current = best;
    } else if (points.length < 22) {
      dragIdx.current = points.length;
      setPoints((prev) => [...prev, { x: Math.max(40, Math.min(1960, x)), z: Math.max(120, Math.min(960, z)) }]);
    }
  };
  const handleMove = (x: number, z: number) => {
    const i = dragIdx.current;
    if (i === null) return;
    setPoints((prev) => prev.map((p, j) => (j === i ? { x: Math.max(40, Math.min(1960, x)), z: Math.max(120, Math.min(960, z)) } : p)));
  };

  const arrived = (xr: number) => points.some((p) => Math.hypot(xr - p.x, p.z) <= radius);
  const recordingDots = useMemo(() => {
    const dots: { x: number; y: number; key: string }[] = [];
    for (const p of points) {
      for (const xr of RECEIVERS) {
        const dist = Math.hypot(xr - p.x, p.z);
        if (dist <= radius) {
          dots.push({ x: xr, y: (dist / DOMAIN.vTrue) * 1000, key: `${p.x}-${xr}` });
        }
      }
    }
    return dots;
  }, [points, radius]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-400"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {playing ? "Pause explosion" : "Explode!"}
        </button>
        <button
          type="button"
          onClick={() => {
            setTAnim(0);
            setPlaying(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-slate-200 ring-1 ring-slate-600/60 transition-colors hover:bg-slate-700"
        >
          <RotateCcw className="h-4 w-4" /> Restart
        </button>
        <button
          type="button"
          onClick={() => setPoints(INITIAL)}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-slate-200 ring-1 ring-slate-600/60 transition-colors hover:bg-slate-700"
        >
          Reset reflector
        </button>
        <span className="text-sm text-slate-400">Click the subsurface to add scatterers; drag points to reshape the reflector.</span>
        <span className="ml-auto">
          <ViewSource code={CORE_CODE} title="Exploding-reflector traveltime" />
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <DepthPanel
          xMax={DOMAIN.widthM}
          zMax={Z_MAX}
          title="Subsurface — wavefronts exploding upward"
          interactive
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={() => (dragIdx.current = null)}
        >
          {points.map((p, i) => (
            <circle key={`w${i}`} cx={p.x} cy={p.z} r={radius} fill="rgba(59,130,246,0.10)" stroke="#60a5fa" strokeWidth={2.5} opacity={0.8} />
          ))}
          <polyline points={polyline} fill="none" stroke="#f8fafc" strokeWidth={5} strokeLinejoin="round" />
          {points.map((p, i) => (
            <circle key={`p${i}`} cx={p.x} cy={p.z} r={17} fill="#f8fafc" stroke="#0f172a" strokeWidth={4} />
          ))}
          {RECEIVERS.map((xr) => {
            const on = arrived(xr);
            return on ? (
              <circle key={`r${xr}`} cx={xr} cy={0} r={15} fill="#38bdf8" />
            ) : (
              <polygon key={`r${xr}`} points={`${xr},2 ${xr - 13},34 ${xr + 13},34`} fill="#475569" opacity={0.8} />
            );
          })}
        </DepthPanel>

        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Surface recording building up (one-way time)
          </div>
          <svg viewBox="0 0 2000 900" preserveAspectRatio="none" className="h-auto w-full rounded-md bg-[#0b1120] ring-1 ring-slate-700/50" role="img" aria-label="Surface recording assembled from wavefront arrivals">
            {[0, 250, 500, 750].map((t) => (
              <g key={t}>
                <line x1={0} y1={(t / 850) * 900} x2={2000} y2={(t / 850) * 900} stroke="#334155" strokeWidth={1.5} opacity={0.55} />
                <text x={10} y={(t / 850) * 900 + 30} fill="#94a3b8" fontSize={34} fontFamily="ui-monospace, monospace">
                  {t} ms
                </text>
              </g>
            ))}
            {recordingDots.map((d) => (
              <circle key={d.key} cx={d.x} cy={((d.y / 850) * 900)} r={7} fill="#fbbf24" opacity={0.75} />
            ))}
          </svg>
          <p className="mt-2 font-mono text-xs text-slate-400">
            explosion time t = {tAnim.toFixed(2)} s → wavefront radius r = {Math.round(radius)} m
          </p>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-400">
        Each reflector point explodes a circular wavefront. Where a front kisses the surface, that receiver records an
        arrival — and the arrivals drawn in the strip trace the familiar curves of the seismogram.{" "}
        <strong className="text-slate-200">Migration is this movie played backwards.</strong>
      </p>
    </div>
  );
}
