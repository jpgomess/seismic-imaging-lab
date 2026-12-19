import { useMemo, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Badge, Segmented } from "../../../components/ui/Controls";
import { ScientificSlider } from "../../../components/ui/ScientificSlider";
import { ViewSource } from "../../../components/ui/ViewSource";
import { SeismicPanel } from "../../../components/seismic/SeismicPanel";
import { useAnimationFrame } from "../../../hooks/useAnimationFrame";
import type { ColormapName } from "../../../physics/colormaps";
import { migrateZeroOffset, type ImageGrid } from "../../../physics/kirchhoff";
import { buildZeroOffsetGather, reflectorSegment } from "../../../physics/synthetics";
import { transposeGather } from "../../../physics/utils";
import { derivativeGather } from "../../../physics/wavelets";
import { DOMAIN, T_MAX_MS, formatMs } from "../shared";

const MIG_GRID: ImageGrid = { nx: 180, nz: 120, x0: 0, dx: DOMAIN.widthM / 179, z0: 0, dz: DOMAIN.depthM / 119 };

const CORE_CODE = `// src/physics/kirchhoff.ts — the summation behind every panel here
for each image point (x, z):
  for each trace at surface position xs:
    tau = 2 * sqrt((x - xs)^2 + z^2) / v_mig   // Double Square Root
    if incidence angle > aperture: skip
    acc += cos(theta) * d(xs, tau)             // d already carries F = d/dt
  I(x, z) = acc`;

export function BeforeAfterMigration() {
  const [vMig, setVMig] = useState(DOMAIN.vTrue);
  const [animT, setAnimT] = useState(1); // 1 = finished (at target velocity)
  const [animating, setAnimating] = useState(false);
  const [colormap, setColormap] = useState<ColormapName>("diverging");
  const fromRef = useRef(DOMAIN.vTrue * 0.55);

  useAnimationFrame((dt) => {
    setAnimT((t) => {
      const next = t + dt / 1800;
      if (next >= 1) {
        setAnimating(false);
        return 1;
      }
      return next;
    });
  }, animating);

  const displayV = animT >= 1 ? vMig : fromRef.current + (vMig - fromRef.current) * animT;

  const { gatherView, derivative } = useMemo(() => {
    const scatterers = [
      ...reflectorSegment(250, 420, 1750, 860, 25, 1),
      { x: 550, z: 300, amplitude: 1 },
      { x: 1150, z: 880, amplitude: -1 },
      { x: 1650, z: 430, amplitude: 1 },
    ];
    const g = buildZeroOffsetGather(scatterers, {
      nTraces: 81,
      dxTrace: 25,
      x0Trace: 0,
      nTime: DOMAIN.nTime,
      dt: DOMAIN.dt,
      velocity: DOMAIN.vTrue,
      peakFrequencyHz: DOMAIN.peakFrequencyHz,
    });
    return { gatherView: transposeGather(g, 81, DOMAIN.nTime), derivative: derivativeGather(g, 81, DOMAIN.nTime, DOMAIN.dt) };
  }, []);

  const image = useMemo(
    () => migrateZeroOffset(derivative, 81, DOMAIN.nTime, DOMAIN.dt, 0, 25, MIG_GRID, { velocity: displayV, apertureMaxDeg: 65 }),
    [derivative, displayV],
  );

  const startMigrate = () => {
    fromRef.current = vMig * 0.55;
    setAnimT(0);
    setAnimating(true);
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end gap-4">
        <button
          type="button"
          onClick={startMigrate}
          disabled={animating}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-400 disabled:opacity-50"
        >
          {animating ? <RotateCcw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          {animating ? "Migrating…" : "Migrate!"}
        </button>
        <div className="min-w-56 flex-1">
          <ScientificSlider
            label="Migration velocity"
            value={vMig}
            min={1400}
            max={3600}
            step={25}
            unit="m/s"
            hint="True velocity is 2500 m/s. Drag away from it after migrating to break the image."
            onChange={(v) => {
              setVMig(v);
              setAnimT(1);
              setAnimating(false);
            }}
          />
        </div>
        <Segmented
          label="Colormap"
          value={colormap}
          options={[
            { value: "diverging", label: "Diverging" },
            { value: "gray", label: "Grayscale" },
          ]}
          onChange={setColormap}
        />
        <ViewSource code={CORE_CODE} title="Before/After migration kernel" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <figure>
          <figcaption className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Before — unmigrated (time section)
            <Badge tone="warning">Hyperbolas · mispositioned dips</Badge>
          </figcaption>
          <SeismicPanel
            data={gatherView}
            nx={81}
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
            ariaLabel="Unmigrated synthetic seismogram with diffraction hyperbolas"
          />
        </figure>
        <figure>
          <figcaption className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            After — migrated (depth section)
            <Badge tone="success">v = {Math.round(displayV)} m/s</Badge>
          </figcaption>
          <div className={Math.abs(displayV - DOMAIN.vTrue) < 60 ? "rounded-md ring-2 ring-emerald-400/70" : ""}>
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
              ariaLabel="Migrated depth image"
            />
          </div>
        </figure>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-400">
        Press <strong className="text-slate-200">Migrate!</strong> and watch the hyperbolas collapse while the dipping
        reflector slides up-dip into its true position. Then drag the velocity slider off 2500 m/s — the image breaks
        in exactly the way Chapter 4 dissects.
      </p>
    </div>
  );
}
