import { useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Badge, Card, Segmented } from "../../components/ui/Controls";
import { Slider } from "../../components/ui/Slider";
import { Toggle } from "../../components/ui/Toggle";
import { SeismicPanel, PLOT_MARGIN } from "../../components/seismic/SeismicPanel";
import type { ColormapName } from "../../physics/colormap";
import { migrateZeroOffset, type MigrationGrid } from "../../physics/kirchhoff";
import { buildZeroOffsetGather, transposeGather, type Diffractor } from "../../physics/synthetics";
import { derivativeGather } from "../../physics/wavelet";
import { DOMAIN } from "./shared";

const N_TRACES = 81;
const DX_TRACE = 25;
const T_MAX_MS = DOMAIN.nTime * DOMAIN.dt * 1000;
const MIG_GRID: MigrationGrid = { nx: 180, nz: 120, x0: 0, dx: DOMAIN.widthM / 179, z0: 0, dz: DOMAIN.depthM / 119 };

const PRESET: Diffractor[] = [
  { x: 650, z: 480, amplitude: 1 },
  { x: 1150, z: 760, amplitude: -1 },
  { x: 1600, z: 560, amplitude: 1 },
];

type Regime = "under" | "exact" | "over";

export function VelocityLab() {
  const [diffractors, setDiffractors] = useState<Diffractor[]>(PRESET);
  const [vMig, setVMig] = useState(DOMAIN.vTrue);
  const [useDerivative, setUseDerivative] = useState(true);
  const [colormap, setColormap] = useState<ColormapName>("diverging");
  const dragIdx = useRef<number | null>(null);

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
    const input = useDerivative ? derivativeGather(gather, N_TRACES, DOMAIN.nTime, DOMAIN.dt) : gather;
    return migrateZeroOffset(input, N_TRACES, DOMAIN.nTime, DOMAIN.dt, 0, DX_TRACE, MIG_GRID, {
      velocity: vMig,
      apertureMaxDeg: 70,
    });
  }, [gather, useDerivative, vMig]);

  const ratio = vMig / DOMAIN.vTrue;
  const regime: Regime = ratio < 0.97 ? "under" : ratio > 1.03 ? "over" : "exact";

  const toPhysical = (xn: number, yn: number) => ({
    x: Math.max(40, Math.min(DOMAIN.widthM - 40, xn * DOMAIN.widthM)),
    z: Math.max(60, Math.min(DOMAIN.depthM - 40, yn * DOMAIN.depthM)),
  });

  const handleDown = (xn: number, yn: number) => {
    const { x, z } = toPhysical(xn, yn);
    let best = -1;
    let bestD = Infinity;
    diffractors.forEach((d, i) => {
      const dist = Math.hypot((x - d.x) / DOMAIN.widthM, (z - d.z) / DOMAIN.depthM);
      if (dist < bestD) {
        bestD = dist;
        best = i;
      }
    });
    if (best >= 0 && bestD < 0.07) {
      dragIdx.current = best;
    } else if (diffractors.length < 8) {
      const amp = diffractors.length % 2 === 0 ? 1 : -1;
      dragIdx.current = diffractors.length;
      setDiffractors((prev) => [...prev, { x, z, amplitude: amp }]);
    }
  };

  const handleMove = (xn: number, yn: number) => {
    const i = dragIdx.current;
    if (i === null) return;
    const { x, z } = toPhysical(xn, yn);
    setDiffractors((prev) => prev.map((d, j) => (j === i ? { ...d, x, z } : d)));
  };

  return (
    <Card>
      <div className="mb-4 grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-start">
        <Slider
          label="Migration velocity v_mig"
          value={vMig}
          min={1700}
          max={3400}
          step={10}
          unit="m/s"
          hint={`True velocity is ${DOMAIN.vTrue} m/s. Ratio v_mig / v_true = ${ratio.toFixed(2)}.`}
          onChange={setVMig}
        />
        <Segmented
          label="Colormap"
          value={colormap}
          options={[
            { value: "diverging", label: "Diverging" },
            { value: "gray", label: "Grayscale" },
          ]}
          onChange={setColormap}
        />
        <button
          type="button"
          onClick={() => setDiffractors(PRESET)}
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 ring-1 ring-slate-600/60 transition-colors hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset diffractors
        </button>
      </div>

      <div className="mb-4">
        <Toggle
          label="Phase filter F = d/dt"
          checked={useDerivative}
          hint="Kirchhoff's integral needs a derivative (90° phase shift). Turn it off to see the unfiltered, zero-phase smear."
          onChange={setUseDerivative}
        />
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        {regime === "under" ? <Badge>Under-migrated · tails sag below the point</Badge> : null}
        {regime === "exact" ? <Badge tone="active">Focused · v_mig = v_true</Badge> : null}
        {regime === "over" ? <Badge>Over-migrated · “smile” curving below</Badge> : null}
        <span className="text-slate-400">
          Click the depth panel to add a diffractor (max 8); drag a ringed point to move it.
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <figure>
          <figcaption className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Synthetic data · zero-offset gather
          </figcaption>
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
            formatY={(v) => String(Math.round(v))}
          />
        </figure>
        <figure>
          <figcaption className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Kirchhoff migration · depth image
          </figcaption>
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
            interactive
            onPlotPointerDown={handleDown}
            onPlotPointerMove={handleMove}
            onPlotPointerUp={() => (dragIdx.current = null)}
          >
            {diffractors.map((d, i) => (
              <span
                key={i}
                className={`absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ${
                  d.amplitude >= 0 ? "bg-red-400/80 ring-red-100" : "bg-sky-400/80 ring-sky-100"
                }`}
                style={{
                  left: `calc(${PLOT_MARGIN.left}px + ${(d.x / DOMAIN.widthM).toFixed(4)} * (100% - ${PLOT_MARGIN.left + PLOT_MARGIN.right}px))`,
                  top: `calc(${PLOT_MARGIN.top}px + ${(d.z / DOMAIN.depthM).toFixed(4)} * (100% - ${PLOT_MARGIN.top + PLOT_MARGIN.bottom}px))`,
                }}
              />
            ))}
          </SeismicPanel>
        </figure>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-400">
        Wrong velocity, wrong ellipse: the summation curve misses the hyperbola apex, so energy focuses above the point
        (tails <em>below</em> — under-migrated) or overshoots into a <em>smile</em> (over-migrated). This is why velocity
        model building and migration velocity analysis exist.
      </p>
    </Card>
  );
}
