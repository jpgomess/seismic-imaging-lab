import { useMemo, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Badge, Segmented } from "../../../components/ui/Controls";
import { ScientificSlider } from "../../../components/ui/ScientificSlider";
import { ViewSource } from "../../../components/ui/ViewSource";
import { DepthPanel } from "../../../components/seismic/DepthPanel";
import { SeismicPanel } from "../../../components/seismic/SeismicPanel";
import { useAnimationFrame } from "../../../hooks/useAnimationFrame";
import type { ColormapName } from "../../../physics/colormaps";
import { migrateZeroOffset, type ImageGrid } from "../../../physics/kirchhoff";
import { buildZeroOffsetGather, type Diffractor } from "../../../physics/synthetics";
import { transposeGather } from "../../../physics/utils";
import { derivativeGather } from "../../../physics/wavelets";
import { DOMAIN, T_MAX_MS, formatMs } from "../shared";

const N_TRACES = 81;
const DX_TRACE = 25;
const MIG_GRID: ImageGrid = { nx: 160, nz: 110, x0: 0, dx: DOMAIN.widthM / 159, z0: 0, dz: DOMAIN.depthM / 109 };
const COLORS = ["#f87171", "#38bdf8", "#fbbf24", "#34d399", "#e879f9"];
const PRESET: Diffractor[] = [
  { x: 600, z: 450, amplitude: 1 },
  { x: 1150, z: 760, amplitude: -1 },
  { x: 1600, z: 540, amplitude: 1 },
];
const V_MIN = DOMAIN.vTrue * 0.5;
const V_MAX = DOMAIN.vTrue * 2;

const CORE_CODE = `// src/physics/kirchhoff.ts — collapse happens iff the ellipse matches the hyperbola
tau(x, z; xs) = 2 * sqrt((x - xs)^2 + z^2) / v_mig
I(x, z) = sum_xs  cos(theta) * F[d](xs, tau)      // F = d/dt
// v_mig < v_true: residual tails below the point (under-migrated)
// v_mig > v_true: energy crosses over into smiles (over-migrated)`;

export function CollapsingDiffraction() {
  const [diffractors, setDiffractors] = useState<Diffractor[]>(PRESET);
  const [vMig, setVMig] = useState(DOMAIN.vTrue);
  const [sweeping, setSweeping] = useState(false);
  const [colormap, setColormap] = useState<ColormapName>("diverging");
  const dragIdx = useRef<number | null>(null);

  useAnimationFrame((dt) => {
    setVMig((v) => {
      const next = v + ((V_MAX - V_MIN) * dt) / 5000;
      if (next >= V_MAX) {
        setSweeping(false);
        return V_MAX;
      }
      return next;
    });
  }, sweeping);

  const gather = useMemo(
    () =>
      buildZeroOffsetGather(diffractors, {
        nTraces: N_TRACES,
        dxTrace: DX_TRACE,
        x0Trace: 0,
        nTime: DOMAIN.nTime,
        dt: DOMAIN.dt,
        velocity: DOMAIN.vTrue,
        peakFrequencyHz: DOMAIN.peakFrequencyHz,
      }),
    [diffractors],
  );
  const gatherView = useMemo(() => transposeGather(gather, N_TRACES, DOMAIN.nTime), [gather]);
  const image = useMemo(() => {
    const d = derivativeGather(gather, N_TRACES, DOMAIN.nTime, DOMAIN.dt);
    return migrateZeroOffset(d, N_TRACES, DOMAIN.nTime, DOMAIN.dt, 0, DX_TRACE, MIG_GRID, { velocity: vMig, apertureMaxDeg: 70 });
  }, [gather, vMig]);

  const ratio = vMig / DOMAIN.vTrue;
  const regime = ratio < 0.97 ? "under" : ratio > 1.03 ? "over" : "exact";

  const handleDown = (x: number, z: number) => {
    const cx = Math.max(40, Math.min(1960, x));
    const cz = Math.max(60, Math.min(1160, z));
    let best = -1;
    let bestD = Infinity;
    diffractors.forEach((d, i) => {
      const dist = Math.hypot((cx - d.x) / DOMAIN.widthM, (cz - d.z) / DOMAIN.depthM);
      if (dist < bestD) {
        bestD = dist;
        best = i;
      }
    });
    if (best >= 0 && bestD < 0.07) {
      dragIdx.current = best;
    } else if (diffractors.length < 5) {
      dragIdx.current = diffractors.length;
      setDiffractors((prev) => [...prev, { x: cx, z: cz, amplitude: prev.length % 2 === 0 ? 1 : -1 }]);
    }
  };
  const handleMove = (x: number, z: number) => {
    const i = dragIdx.current;
    if (i === null) return;
    setDiffractors((prev) =>
      prev.map((d, j) =>
        j === i ? { ...d, x: Math.max(40, Math.min(1960, x)), z: Math.max(60, Math.min(1160, z)) } : d,
      ),
    );
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end gap-4">
        <div className="min-w-64 flex-1">
          <ScientificSlider
            label="Migration velocity v_mig"
            value={vMig}
            min={V_MIN}
            max={V_MAX}
            step={25}
            unit="m/s"
            format={(v) => `${Math.round(v)} (${(v / DOMAIN.vTrue).toFixed(2)}×)`}
            hint={`True velocity ${DOMAIN.vTrue} m/s. Green glow = focused.`}
            onChange={(v) => {
              setVMig(v);
              setSweeping(false);
            }}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setVMig(V_MIN);
            setSweeping(true);
          }}
          disabled={sweeping}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-400 disabled:opacity-50"
        >
          <Play className="h-4 w-4" /> Sweep velocity
        </button>
        <button
          type="button"
          onClick={() => setDiffractors(PRESET)}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-slate-200 ring-1 ring-slate-600/60 transition-colors hover:bg-slate-700"
        >
          <RotateCcw className="h-4 w-4" /> Reset
        </button>
        <Segmented
          label="Colormap"
          value={colormap}
          options={[
            { value: "diverging", label: "Diverging" },
            { value: "gray", label: "Grayscale" },
          ]}
          onChange={setColormap}
        />
        <ViewSource code={CORE_CODE} title="Diffraction-collapse kernel" />
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        {regime === "under" ? <Badge tone="warning">Under-migrated — residual tails sag below the point</Badge> : null}
        {regime === "exact" ? <Badge tone="success">Focused ✓ — v_mig = v_true</Badge> : null}
        {regime === "over" ? <Badge tone="warning">Over-migrated — smiles curve upward</Badge> : null}
        <span className="text-slate-400">Click the model to place diffractors (max 5); drag a coloured point to move it.</span>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <DepthPanel
          xMax={DOMAIN.widthM}
          zMax={DOMAIN.depthM}
          title="Depth model — click to place"
          interactive
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={() => (dragIdx.current = null)}
        >
          {diffractors.map((d, i) => (
            <g key={i}>
              <circle cx={d.x} cy={d.z} r={42} fill={COLORS[i % COLORS.length]} opacity={0.9} stroke="#0f172a" strokeWidth={7} />
              <text x={d.x} y={d.z + 16} textAnchor="middle" fill="#0f172a" fontSize={44} fontWeight={700}>
                {i + 1}
              </text>
            </g>
          ))}
        </DepthPanel>

        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Unmigrated data (time)</div>
          <SeismicPanel
            data={gatherView}
            nx={N_TRACES}
            nz={DOMAIN.nTime}
            colormap={colormap}
            xMin={0}
            xMax={DOMAIN.widthM}
            yMin={0}
            yMax={T_MAX_MS}
            xLabel="Surface position x (m)"
            yLabel="Two-way time (ms)"
            yTicks={6}
            formatY={formatMs}
            ariaLabel="Synthetic seismogram with diffraction hyperbolas"
          />
        </div>

        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Migrated image (depth)</div>
          <div className={regime === "exact" ? "rounded-md ring-2 ring-emerald-400/80" : ""}>
            <SeismicPanel
              data={image}
              nx={MIG_GRID.nx}
              nz={MIG_GRID.nz}
              colormap={colormap}
              xMin={0}
              xMax={DOMAIN.widthM}
              yMin={0}
              yMax={DOMAIN.depthM}
              xLabel="Position x (m)"
              yLabel="Depth z (m)"
              ariaLabel="Migrated depth image of the diffractors"
            />
          </div>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-400">
        Wrong velocity, wrong ellipse: the summation curve tangles with the hyperbola instead of coinciding with it, so
        energy focuses <em>below</em> the point (under-migrated) or overshoots into a <em>smile</em>. Press{" "}
        <strong className="text-slate-200">Sweep velocity</strong> and watch the full under → focus → over transition.
      </p>
    </div>
  );
}
