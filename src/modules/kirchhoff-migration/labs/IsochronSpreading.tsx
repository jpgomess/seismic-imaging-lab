import { useMemo, useState } from "react";
import { Card, Segmented } from "../../../components/ui/Controls";
import { ScientificSlider } from "../../../components/ui/ScientificSlider";
import { ViewSource } from "../../../components/ui/ViewSource";
import { PLOT_MARGIN, SeismicPanel } from "../../../components/seismic/SeismicPanel";
import type { ColormapName } from "../../../physics/colormaps";
import { migrateZeroOffset, type ImageGrid } from "../../../physics/kirchhoff";
import { buildZeroOffsetGather, reflectorSegment, segmentDepthAt } from "../../../physics/synthetics";
import { derivativeGather } from "../../../physics/wavelets";
import { DOMAIN } from "../shared";

const X1 = 250, Z1 = 380, X2 = 1750, Z2 = 920;
const N_TRACES = 100;
const DX_TRACE = 20;
const MIG_GRID: ImageGrid = { nx: 180, nz: 130, x0: 0, dx: DOMAIN.widthM / 179, z0: 0, dz: DOMAIN.depthM / 129 };

const CORE_CODE = `// src/physics/kirchhoff.ts — one trace spreads along its isochron
tau(x, z; xs) = 2 * sqrt((x - xs)^2 + z^2) / v
I(x, z) += W(x, z, xs) * d/d t [ d(xs, tau) ]   // constructive only on the true reflector`;

function centredIndices(n: number): Uint32Array {
  const centre = Math.floor(N_TRACES / 2);
  const idx: number[] = [centre];
  for (let k = 1; idx.length < n && k < N_TRACES; k++) {
    if (centre - k >= 0 && idx.length < n) idx.push(centre - k);
    if (centre + k < N_TRACES && idx.length < n) idx.push(centre + k);
  }
  return Uint32Array.from(idx.sort((a, b) => a - b));
}

export function IsochronSpreading() {
  const [nActive, setNActive] = useState(6);
  const [mode, setMode] = useState<"image" | "curves">("image");
  const [colormap, setColormap] = useState<ColormapName>("diverging");

  const derivative = useMemo(() => {
    const g = buildZeroOffsetGather(reflectorSegment(X1, Z1, X2, Z2, 25, 1), {
      nTraces: N_TRACES,
      dxTrace: DX_TRACE,
      x0Trace: 0,
      nTime: DOMAIN.nTime,
      dt: DOMAIN.dt,
      velocity: DOMAIN.vTrue,
      peakFrequencyHz: DOMAIN.peakFrequencyHz,
    });
    return derivativeGather(g, N_TRACES, DOMAIN.nTime, DOMAIN.dt);
  }, []);

  const traceIndices = useMemo(() => centredIndices(nActive), [nActive]);
  const image = useMemo(
    () =>
      migrateZeroOffset(derivative, N_TRACES, DOMAIN.nTime, DOMAIN.dt, 0, DX_TRACE, MIG_GRID, {
        velocity: DOMAIN.vTrue,
        apertureMaxDeg: 70,
        traceIndices,
      }),
    [derivative, traceIndices],
  );

  const arcs = useMemo(
    () =>
      Array.from(traceIndices).map((tr, i) => {
        const xs = tr * DX_TRACE;
        const zRef = segmentDepthAt(xs, X1, Z1, X2, Z2);
        if (!Number.isFinite(zRef)) return null;
        const pts: string[] = [];
        for (let s = 0; s <= 48; s++) {
          const ang = (s / 48) * Math.PI;
          const x = xs + zRef * Math.cos(ang);
          const z = zRef * Math.sin(ang);
          if (x < 0 || x > DOMAIN.widthM || z > DOMAIN.depthM) continue;
          pts.push(`${((x / DOMAIN.widthM) * 1000).toFixed(1)},${((z / DOMAIN.depthM) * 1000).toFixed(1)}`);
        }
        return (
          <polyline
            key={tr}
            points={pts.join(" ")}
            fill="none"
            stroke={`hsl(${(i * 37 + 35) % 360} 85% 68%)`}
            strokeWidth={2.2}
            opacity={0.85}
            vectorEffect="non-scaling-stroke"
          />
        );
      }),
    [traceIndices],
  );

  return (
    <Card>
      <div className="mb-4 grid gap-4 sm:grid-cols-4">
        <ScientificSlider
          label="Number of traces"
          value={nActive}
          min={1}
          max={100}
          step={1}
          hint="Traces join symmetrically around the centre."
          onChange={setNActive}
        />
        <Segmented
          label="View"
          value={mode}
          options={[
            { value: "image", label: "Summed image" },
            { value: "curves", label: "Individual curves" },
          ]}
          onChange={setMode}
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
        <div className="flex items-end justify-start pb-1">
          <ViewSource code={CORE_CODE} title="Isochron spreading kernel" />
        </div>
      </div>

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
        ariaLabel="Kirchhoff image built trace by trace from isochrons"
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

      <p className="mt-3 text-sm leading-relaxed text-slate-400">
        {nActive === 1 ? (
          <>
            With <strong className="text-slate-200">one trace</strong> there is nothing to interfere with — the event
            smears along an isochron, the <em>migration swing</em>. Every point on that semicircle shares one two-way time.
          </>
        ) : (
          <>
            Each trace adds one semicircle. They only agree — constructively — along the true reflector; everywhere else
            the wavelets cancel. Switch to <strong className="text-slate-200">Individual curves</strong> to see the noise
            before the sum cleans it.
          </>
        )}
      </p>
    </Card>
  );
}
