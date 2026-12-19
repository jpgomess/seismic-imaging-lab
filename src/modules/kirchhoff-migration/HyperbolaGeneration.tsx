import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, X, Zap } from "lucide-react";
import { PLOT_MARGIN, SeismicPanel } from "../../components/seismic/SeismicPanel";
import { DOMAIN } from "./shared";

/**
 * Animated explanation of the opening hyperbola.
 *
 * Zero-offset geometry: source and receiver share the same surface position
 * xs and sweep across the line. For each xs the ray goes down to the single
 * diffractor at (1000 m, 650 m) and back, so the recorded event time is
 *   tau(xs) = 2 * sqrt((xs - 1000)^2 + 650^2) / v
 * which is exactly the hyperbola drawn on the gather. The gather panel
 * (time section) and the subsurface schematic (rays) are driven by the
 * same animation progress, so the reader watches the event being traced
 * on the section while the travel path grows on the schematic.
 */

const DIFFRACTOR = { x: 1000, z: 650 };
const DURATION_MS = 8000;
const T_MAX_MS = DOMAIN.nTime * DOMAIN.dt * 1000;

function travelTimeMs(xs: number): number {
  const r = Math.hypot(xs - DIFFRACTOR.x, DIFFRACTOR.z);
  return (2 * r / DOMAIN.vTrue) * 1000;
}

function hyperbolaPoints(xFrom: number, xTo: number): string {
  const pts: string[] = [];
  const steps = Math.max(2, Math.ceil(Math.abs(xTo - xFrom) / 10));
  for (let i = 0; i <= steps; i++) {
    const x = xFrom + (xTo - xFrom) * (i / steps);
    pts.push(`${((x / DOMAIN.widthM) * 1000).toFixed(1)},${((travelTimeMs(x) / T_MAX_MS) * 1000).toFixed(1)}`);
  }
  return pts.join(" ");
}

/* ---------------- subsurface schematic helpers ---------------- */

const SCH_X0 = 70;
const SCH_X1 = 1930;
const SCH_Z0 = 46; // surface line (px in viewBox)
const SCH_Z1 = 900; // z = 1000 m
const zone = (x: number) => SCH_X0 + (x / DOMAIN.widthM) * (SCH_X1 - SCH_X0);
const zoneZ = (z: number) => SCH_Z0 + (z / 1000) * (SCH_Z1 - SCH_Z0);

function starPoints(cx: number, cy: number, outer: number, inner: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

export function HyperbolaGeneration({ data }: { data: Float32Array }) {
  const [showAnim, setShowAnim] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const lastTsRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) {
      lastTsRef.current = null;
      return;
    }
    let raf = 0;
    const step = (ts: number) => {
      if (lastTsRef.current !== null) {
        const dt = ts - lastTsRef.current;
        setProgress((p) => {
          const next = p + dt / DURATION_MS;
          return next >= 1 ? next - 1 : next;
        });
      }
      lastTsRef.current = ts;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const xs = progress * DOMAIN.widthM;
  const r = Math.hypot(xs - DIFFRACTOR.x, DIFFRACTOR.z);
  const tauMs = travelTimeMs(xs);
  const fullHyperbola = useMemo(() => hyperbolaPoints(0, DOMAIN.widthM), []);
  const tracedHyperbola = useMemo(() => hyperbolaPoints(0, Math.max(xs, 1)), [xs]);

  const startPlayback = () => {
    setShowAnim(true);
    setPlaying(true);
  };
  const restart = () => {
    setProgress(0);
    setPlaying(true);
  };

  if (!showAnim) {
    return (
      <div>
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={startPlayback}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 shadow transition-colors hover:bg-amber-300"
          >
            <Play className="h-4 w-4" /> How was this hyperbola generated?
          </button>
        </div>
        <SeismicPanel
          data={data}
          nx={81}
          nz={DOMAIN.nTime}
          xMin={0}
          xMax={DOMAIN.widthM}
          yMin={0}
          yMax={T_MAX_MS}
          xLabel="Surface position x (m)"
          yLabel="Two-way time (ms)"
          yTicks={6}
          formatY={(v) => String(Math.round(v))}
        />
      </div>
    );
  }

  const sourceSchematicX = xs - 24; // symbols offset for readability (zero-offset)
  const receiverSchematicX = xs + 24;
  const labelX = Math.max(180, Math.min(1820, xs));

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-300"
          aria-label={playing ? "Pause animation" : "Play animation"}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {playing ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          onClick={restart}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-slate-200 ring-1 ring-slate-600/60 transition-colors hover:bg-slate-700"
        >
          <RotateCcw className="h-4 w-4" /> Restart sweep
        </button>
        <span className="ml-auto inline-flex items-center gap-3 text-[11px] font-medium text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-amber-300" /> Source
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0 w-0 border-x-[5px] border-b-[8px] border-x-transparent border-b-sky-300" />
            Receiver
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400 ring-2 ring-white/80" /> Diffractor
          </span>
          <button
            type="button"
            onClick={() => {
              setShowAnim(false);
              setPlaying(false);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] text-slate-300 ring-1 ring-slate-600/60 transition-colors hover:bg-slate-700"
          >
            <X className="h-3.5 w-3.5" /> Hide animation
          </button>
        </span>
      </div>

      <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
        <div className="h-full bg-amber-400 transition-none" style={{ width: `${(progress * 100).toFixed(2)}%` }} />
      </div>
      <p className="mb-4 font-mono text-xs text-slate-300">
        source/receiver x<sub>s</sub> = {Math.round(xs)} m · one-way path r = {Math.round(r)} m · τ = 2r/v ={" "}
        {Math.round(tauMs)} ms
      </p>

      <div className="grid gap-4 lg:grid-cols-2">
        <figure>
          <figcaption className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Time section — event being recorded trace by trace
          </figcaption>
          <SeismicPanel
            data={data}
            nx={81}
            nz={DOMAIN.nTime}
            xMin={0}
            xMax={DOMAIN.widthM}
            yMin={0}
            yMax={T_MAX_MS}
            xLabel="Surface position x (m)"
            yLabel="Two-way time (ms)"
            yTicks={6}
            formatY={(v) => String(Math.round(v))}
          >
            <svg
              viewBox="0 0 1000 1000"
              preserveAspectRatio="none"
              className="absolute"
              style={{
                left: PLOT_MARGIN.left,
                top: PLOT_MARGIN.top,
                width: `calc(100% - ${PLOT_MARGIN.left + PLOT_MARGIN.right}px)`,
                height: `calc(100% - ${PLOT_MARGIN.top + PLOT_MARGIN.bottom}px)`,
              }}
            >
              <polyline points={fullHyperbola} fill="none" stroke="#94a3b8" strokeWidth={2} strokeDasharray="7 6" opacity={0.45} vectorEffect="non-scaling-stroke" />
              <line
                x1={(xs / DOMAIN.widthM) * 1000}
                y1={0}
                x2={(xs / DOMAIN.widthM) * 1000}
                y2={(tauMs / T_MAX_MS) * 1000}
                stroke="#f8fafc"
                strokeWidth={1.6}
                strokeDasharray="5 5"
                opacity={0.75}
                vectorEffect="non-scaling-stroke"
              />
              <polyline points={tracedHyperbola} fill="none" stroke="#fbbf24" strokeWidth={3.4} vectorEffect="non-scaling-stroke" />
              <circle cx={(xs / DOMAIN.widthM) * 1000} cy={(tauMs / T_MAX_MS) * 1000} r={10} fill="#fbbf24" stroke="#fff7ed" strokeWidth={3} vectorEffect="non-scaling-stroke" />
            </svg>
            {/* Coincident zero-offset source/receiver symbols, offset so both stay legible */}
            <span
              className="absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-amber-400 text-[10px] font-bold text-slate-950 shadow ring-2 ring-slate-950/60"
              style={{
                left: `calc(${PLOT_MARGIN.left}px + ${(xs / DOMAIN.widthM).toFixed(4)} * (100% - ${PLOT_MARGIN.left + PLOT_MARGIN.right}px) - 13px)`,
                top: PLOT_MARGIN.top + 12,
              }}
            >
              S
            </span>
            <span
              className="absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-sky-400 text-[10px] font-bold text-slate-950 shadow ring-2 ring-slate-950/60"
              style={{
                left: `calc(${PLOT_MARGIN.left}px + ${(xs / DOMAIN.widthM).toFixed(4)} * (100% - ${PLOT_MARGIN.left + PLOT_MARGIN.right}px) + 13px)`,
                top: PLOT_MARGIN.top + 12,
              }}
            >
              R
            </span>
          </SeismicPanel>
        </figure>

        <figure>
          <figcaption className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Subsurface — the same sweep, ray by ray
          </figcaption>
          <div className="relative w-full overflow-hidden rounded-sm bg-[#070b11]" style={{ aspectRatio: "2 / 1" }}>
            <svg viewBox="0 0 2000 1000" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              {[0, 250, 500, 750, 1000].map((z) => (
                <g key={z}>
                  <line x1={SCH_X0} y1={zoneZ(z)} x2={SCH_X1} y2={zoneZ(z)} stroke="#334155" strokeWidth={z === 0 ? 5 : 2} opacity={z === 0 ? 1 : 0.55} />
                  <text x={8} y={zoneZ(z) + 12} fill="#94a3b8" fontSize={34} fontFamily="ui-monospace, monospace">
                    {z}
                  </text>
                </g>
              ))}
              <text x={SCH_X0} y={968} fill="#94a3b8" fontSize={34} fontFamily="ui-monospace, monospace">0 m</text>
              <text x={950} y={968} fill="#94a3b8" fontSize={34} fontFamily="ui-monospace, monospace">1000 m</text>
              <text x={1780} y={968} fill="#94a3b8" fontSize={34} fontFamily="ui-monospace, monospace">2000 m</text>
              <text x={8} y={zoneZ(0) - 14} fill="#cbd5e1" fontSize={30}>depth (m)</text>

              {/* receiver array (all traces) */}
              {Array.from({ length: 81 }, (_, i) => {
                const bx = zone(i * 25);
                const active = Math.abs(i * 25 - xs) < 13;
                return (
                  <polygon
                    key={i}
                    points={`${bx},${SCH_Z0 - 26} ${bx - 15},${SCH_Z0 + 4} ${bx + 15},${SCH_Z0 + 4}`}
                    fill={active ? "#38bdf8" : "#475569"}
                    opacity={active ? 1 : 0.65}
                  />
                );
              })}

              {/* rays source -> diffractor -> receiver */}
              <line x1={zone(sourceSchematicX)} y1={SCH_Z0} x2={zone(DIFFRACTOR.x)} y2={zoneZ(DIFFRACTOR.z)} stroke="#fbbf24" strokeWidth={5} />
              <line x1={zone(DIFFRACTOR.x)} y1={zoneZ(DIFFRACTOR.z)} x2={zone(receiverSchematicX)} y2={SCH_Z0} stroke="#38bdf8" strokeWidth={5} />

              {/* active source (star) and receiver (triangle) */}
              <polygon points={starPoints(zone(sourceSchematicX), SCH_Z0, 34, 15)} fill="#fbbf24" stroke="#451a03" strokeWidth={3} />
              <polygon
                points={`${zone(receiverSchematicX)},${SCH_Z0 - 34} ${zone(receiverSchematicX) - 28},${SCH_Z0 + 16} ${zone(receiverSchematicX) + 28},${SCH_Z0 + 16}`}
                fill="#38bdf8"
                stroke="#082f49"
                strokeWidth={3}
              />
              <text x={zone(labelX)} y={176} textAnchor="middle" fill="#fde68a" fontSize={36} fontWeight={700} stroke="#070b11" strokeWidth={7} style={{ paintOrder: "stroke" }}>
                S ↓ diffractor
              </text>
              <text x={zone(labelX)} y={218} textAnchor="middle" fill="#bae6fd" fontSize={36} fontWeight={700} stroke="#070b11" strokeWidth={7} style={{ paintOrder: "stroke" }}>
                R receives later when far away
              </text>

              {/* diffractor */}
              <circle cx={zone(DIFFRACTOR.x)} cy={zoneZ(DIFFRACTOR.z)} r={26} fill="#ef4444" stroke="#fecaca" strokeWidth={6} />
              <circle cx={zone(DIFFRACTOR.x)} cy={zoneZ(DIFFRACTOR.z)} r={8} fill="#fff" />
              <text x={zone(DIFFRACTOR.x) + 44} y={zoneZ(DIFFRACTOR.z) + 12} fill="#fecaca" fontSize={38} fontWeight={600}>
                diffractor (1000 m, 650 m)
              </text>
            </svg>
          </div>
          <p className="mt-6 text-xs leading-relaxed text-slate-500">
            Depth axis truncated at 1000 m for legibility. Source and receiver symbols are drawn slightly split —
            at zero offset they occupy the same surface position.
          </p>
        </figure>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-400">
        When the pair sits right above the diffractor the path is shortest (650 m down, 650 m back: τ ≈ 520 ms — the
        hyperbola <strong className="text-slate-200">apex</strong>). Step sideways and the path r grows, so the same
        wavelet arrives later on every farther trace. Join those arrival times and you get the curved{" "}
        <strong className="text-slate-200">arms</strong> — the hyperbola is just “distance travelled” plotted against
        surface position.
      </p>
    </div>
  );
}
