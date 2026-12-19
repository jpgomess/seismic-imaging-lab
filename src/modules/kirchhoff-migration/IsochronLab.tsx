import { useMemo, useState } from "react";
import { Card, Segmented } from "../../components/ui/Controls";
import { Slider } from "../../components/ui/Slider";
import { PLOT_MARGIN, SeismicPanel } from "../../components/seismic/SeismicPanel";
import { migrateZeroOffset, type MigrationGrid } from "../../physics/kirchhoff";
import { buildZeroOffsetGather, reflectorSegment, segmentDepthAt } from "../../physics/synthetics";
import { derivativeGather } from "../../physics/wavelet";
import type { ColormapName } from "../../physics/colormap";
import { DOMAIN } from "./shared";

const X1 = 250, Z1 = 380, X2 = 1750, Z2 = 920; // dipping reflector segment
const N_TRACES = 81;
const DX_TRACE = 25;

const MIG_GRID: MigrationGrid = { nx: 180, nz: 130, x0: 0, dx: DOMAIN.widthM / 179, z0: 0, dz: DOMAIN.depthM / 129 };

function centredTraceIndices(n: number): Uint32Array {
  const centre = Math.floor(N_TRACES / 2);
  const idx: number[] = [];
  for (let k = 0; idx.length < n && k < N_TRACES; k++) {
    if (k === 0) idx.push(centre);
    else {
      if (centre - k >= 0 && idx.length < n) idx.push(centre - k);
      if (centre + k < N_TRACES && idx.length < n) idx.push(centre + k);
    }
  }
  return Uint32Array.from(idx.sort((a, b) => a - b));
}

export function IsochronLab() {
  const [nActive, setNActive] = useState(6);
  const [mode, setMode] = useState<"image" | "curves">("image");
  const [colormap, setColormap] = useState<ColormapName>("diverging");

  const gather = useMemo(() => {
    const reflectors = reflectorSegment(X1, Z1, X2, Z2, 25, 1);
    return buildZeroOffsetGather(reflectors, {
      nTraces: N_TRACES,
      dxTrace: DX_TRACE,
      x0Trace: 0,
      nTime: DOMAIN.nTime,
      dt: DOMAIN.dt,
      velocity: DOMAIN.vTrue,
      peakFrequencyHz: DOMAIN.peakFrequencyHz,
    });
  }, []);

  const derivative = useMemo(() => derivativeGather(gather, N_TRACES, DOMAIN.nTime, DOMAIN.dt), [gather]);
  const traceIndices = useMemo(() => centredTraceIndices(nActive), [nActive]);

  const image = useMemo(
    () =>
      migrateZeroOffset(derivative, N_TRACES, DOMAIN.nTime, DOMAIN.dt, 0, DX_TRACE, MIG_GRID, {
        velocity: DOMAIN.vTrue,
        apertureMaxDeg: 70,
        traceIndices,
      }),
    [derivative, traceIndices],
  );

  const arcs = useMemo(() => {
    return Array.from(traceIndices).map((tr, i) => {
      const xs = tr * DX_TRACE;
      const zRef = segmentDepthAt(xs, X1, Z1, X2, Z2);
      if (!Number.isFinite(zRef)) return null;
      const points: string[] = [];
      const steps = 48;
      for (let s = 0; s <= steps; s++) {
        const ang = (s / steps) * Math.PI; // 0..pi across the semicircle
        const x = xs + zRef * Math.cos(ang);
        const z = zRef * Math.sin(ang);
        if (x < 0 || x > DOMAIN.widthM || z > DOMAIN.depthM) continue;
        points.push(`${((x / DOMAIN.widthM) * 1000).toFixed(1)},${((z / DOMAIN.depthM) * 1000).toFixed(1)}`);
      }
      const hue = (i * 37 + 35) % 360;
      return <polyline key={tr} points={points.join(" ")} fill="none" stroke={`hsl(${hue} 85% 68%)`} strokeWidth={2.2} opacity={0.85} vectorEffect="non-scaling-stroke" />;
    });
  }, [traceIndices]);

  return (
    <Card>
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Slider
          label="Active traces"
          value={nActive}
          min={1}
          max={50}
          step={1}
          hint="Traces are added symmetrically around the centre of the section."
          onChange={setNActive}
        />
        <Segmented
          label="View"
          value={mode}
          options={[
            { value: "image", label: "Summed image" },
            { value: "curves", label: "Isochron curves" },
          ]}
          onChange={setMode}
        />
        <Segmented
          label="Colormap"
          value={colormap}
          options={[
            { value: "diverging", label: "Blue–white–red" },
            { value: "gray", label: "Grayscale" },
          ]}
          onChange={setColormap}
        />
      </div>

      <div>
        <SeismicPanel
          data={image}
          nx={MIG_GRID.nx}
          nz={MIG_GRID.nz}
          colormap={colormap}
          xMin={0}
          xMax={DOMAIN.widthM}
          yMin={0}
          yMax={DOMAIN.depthM}
          xLabel="Surface position x (m)"
          yLabel="Depth z (m)"
        >
          {mode === "curves" ? (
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
              {arcs}
            </svg>
          ) : null}
        </SeismicPanel>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-400">
        {nActive === 1 ? (
          <>
            With <strong className="text-slate-200">one trace</strong> there is nothing to interfere with: the event smears along an
            isochron — the famous <em>migration swing</em>. Every point on that semicircle has the same two-way time.
          </>
        ) : (
          <>
            Each new trace adds one semicircle. They only agree — constructively — along the true dipping reflector;
            everywhere else the Ricker wavelets cancel. Try the <strong className="text-slate-200">Isochron curves</strong> view to
            see every contribution before the sum.
          </>
        )}
      </p>
    </Card>
  );
}
