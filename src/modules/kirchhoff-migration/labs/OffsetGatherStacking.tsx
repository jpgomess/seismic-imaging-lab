import { useMemo, useState } from "react";
import { Layers } from "lucide-react";
import { Badge, Segmented } from "../../../components/ui/Controls";
import { ScientificSlider } from "../../../components/ui/ScientificSlider";
import { ViewSource } from "../../../components/ui/ViewSource";
import { DepthPanel } from "../../../components/seismic/DepthPanel";
import { SeismicPanel } from "../../../components/seismic/SeismicPanel";
import type { ColormapName } from "../../../physics/colormaps";
import { migratePrestack, migrateZeroOffset, type ImageGrid } from "../../../physics/kirchhoff";
import { nmoCorrectCmp, stackCmp } from "../../../physics/nmo";
import { buildPrestackDataset, reflectorSegment } from "../../../physics/synthetics";
import { transposeGather } from "../../../physics/utils";
import { derivativeGather } from "../../../physics/wavelets";
import { DOMAIN, T_MAX_MS, formatMs } from "../shared";

const MIDPOINTS = Float32Array.from({ length: 41 }, (_, i) => i * 50);
const OFFSETS = Float32Array.from({ length: 10 }, (_, i) => i * 200);
const CMP_MID_INDEX = 20; // midpoint 1000 m
const MIG_GRID: ImageGrid = { nx: 140, nz: 100, x0: 0, dx: DOMAIN.widthM / 139, z0: 0, dz: DOMAIN.depthM / 99 };

const CORE_CODE = `// src/physics/nmo.ts + kirchhoff.ts
// NMO: resample each offset trace hyperbolic t -> zero-offset t0
t0 = sqrt(t^2 - offset^2 / v_nmo^2)          // flat iff v_nmo == v_true
// Post-stack: NMO -> stack traces -> migrate the stacked section
// Pre-stack: migrate every (midpoint, offset) trace by DSR, then stack images`;

export function OffsetGatherStacking() {
  const [vnmo, setVnmo] = useState(DOMAIN.vTrue);
  const [showStack, setShowStack] = useState(true);
  const [colormap, setColormap] = useState<ColormapName>("diverging");

  const dataset = useMemo(() => {
    const scatterers = [
      ...reflectorSegment(100, 700, 1900, 700, 50, 1),
      { x: 1400, z: 950, amplitude: -1 },
    ];
    return buildPrestackDataset(scatterers, {
      midpoints: MIDPOINTS,
      offsets: OFFSETS,
      nTime: DOMAIN.nTime,
      dt: DOMAIN.dt,
      velocity: DOMAIN.vTrue,
      peakFrequencyHz: DOMAIN.peakFrequencyHz,
    });
  }, []);

  const cmpRaw = useMemo(() => {
    const out = new Float32Array(OFFSETS.length * DOMAIN.nTime);
    for (let io = 0; io < OFFSETS.length; io++) {
      out.set(dataset.subarray((CMP_MID_INDEX * OFFSETS.length + io) * DOMAIN.nTime, (CMP_MID_INDEX * OFFSETS.length + io + 1) * DOMAIN.nTime), io * DOMAIN.nTime);
    }
    return out;
  }, [dataset]);

  const cmpCorrected = useMemo(() => nmoCorrectCmp(cmpRaw, OFFSETS, DOMAIN.nTime, DOMAIN.dt, vnmo), [cmpRaw, vnmo]);
  const stackedTrace = useMemo(() => stackCmp(cmpCorrected, OFFSETS.length, DOMAIN.nTime), [cmpCorrected]);

  /** Post-stack image: NMO+stack every CMP with vnmo, then migrate as zero-offset. */
  const postStackImage = useMemo(() => {
    const stackedSection = new Float32Array(MIDPOINTS.length * DOMAIN.nTime);
    const cmp = new Float32Array(OFFSETS.length * DOMAIN.nTime);
    for (let im = 0; im < MIDPOINTS.length; im++) {
      for (let io = 0; io < OFFSETS.length; io++) {
        cmp.set(dataset.subarray((im * OFFSETS.length + io) * DOMAIN.nTime, (im * OFFSETS.length + io + 1) * DOMAIN.nTime), io * DOMAIN.nTime);
      }
      const corrected = nmoCorrectCmp(cmp, OFFSETS, DOMAIN.nTime, DOMAIN.dt, vnmo);
      stackedSection.set(stackCmp(corrected, OFFSETS.length, DOMAIN.nTime), im * DOMAIN.nTime);
    }
    const deriv = derivativeGather(stackedSection, MIDPOINTS.length, DOMAIN.nTime, DOMAIN.dt);
    return migrateZeroOffset(deriv, MIDPOINTS.length, DOMAIN.nTime, DOMAIN.dt, 0, 50, MIG_GRID, {
      velocity: DOMAIN.vTrue,
      apertureMaxDeg: 65,
    });
  }, [dataset, vnmo]);

  const preStackImage = useMemo(() => {
    const deriv = new Float32Array(dataset.length);
    const t = new Float32Array(DOMAIN.nTime);
    for (let tr = 0; tr < MIDPOINTS.length * OFFSETS.length; tr++) {
      t.set(dataset.subarray(tr * DOMAIN.nTime, (tr + 1) * DOMAIN.nTime));
      deriv.set(derivativeGather(t, 1, DOMAIN.nTime, DOMAIN.dt), tr * DOMAIN.nTime);
    }
    return migratePrestack(
      { data: deriv, midpoints: MIDPOINTS, offsets: OFFSETS, nTime: DOMAIN.nTime, dt: DOMAIN.dt },
      MIG_GRID,
      DOMAIN.vTrue,
      65,
    );
  }, [dataset]);

  const flat = Math.abs(vnmo - DOMAIN.vTrue) < 60;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end gap-4">
        <div className="min-w-64 flex-1">
          <ScientificSlider
            label="NMO velocity v_nmo"
            value={vnmo}
            min={1800}
            max={3400}
            step={25}
            unit="m/s"
            hint="True velocity 2500 m/s flattens the CMP event. Watch the post-stack image smear when it is wrong."
            onChange={setVnmo}
          />
        </div>
        <button
          type="button"
          onClick={() => setShowStack((s) => !s)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-400"
        >
          <Layers className="h-4 w-4" /> {showStack ? "Hide stack" : "Stack traces"}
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
        <ViewSource code={CORE_CODE} title="NMO + stacking + migration order" />
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <Badge tone={flat ? "success" : "warning"}>{flat ? "Event flat ✓ — stack is coherent" : "Residual moveout — stack smears"}</Badge>
        <Badge tone="neutral">Post-stack image uses your v_nmo · Pre-stack image migrates every offset with DSR</Badge>
      </div>

      <div className="grid gap-4 xl:grid-cols-4">
        <DepthPanel xMax={DOMAIN.widthM} zMax={DOMAIN.depthM} title="Depth model">
          <line x1={100} y1={700} x2={1900} y2={700} stroke="#f8fafc" strokeWidth={5} />
          <circle cx={1400} cy={950} r={34} fill="#f87171" stroke="#0f172a" strokeWidth={6} />
          <text x={120} y={660} fill="#e2e8f0" fontSize={44}>flat reflector · z = 700 m</text>
          <text x={1330} y={900} fill="#fca5a5" fontSize={40}>diffractor</text>
          <line x1={1000} y1={0} x2={1000} y2={DOMAIN.depthM} stroke="#38bdf8" strokeWidth={3} strokeDasharray="18 14" />
          <text x={1020} y={80} fill="#7dd3fc" fontSize={38}>CMP midpoint 1000 m</text>
        </DepthPanel>

        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">CMP gather — offsets vs time</div>
          <SeismicPanel
            data={transposeGather(cmpRaw, OFFSETS.length, DOMAIN.nTime)}
            nx={OFFSETS.length}
            nz={DOMAIN.nTime}
            colormap={colormap}
            xMin={0}
            xMax={OFFSETS[OFFSETS.length - 1]}
            yMin={0}
            yMax={T_MAX_MS}
            xLabel="Offset (m)"
            yLabel="Time (ms)"
            yTicks={6}
            formatY={formatMs}
            ariaLabel="Common midpoint gather before NMO correction"
          />
        </div>

        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">After NMO (v = {Math.round(vnmo)} m/s)</div>
          <SeismicPanel
            data={transposeGather(cmpCorrected, OFFSETS.length, DOMAIN.nTime)}
            nx={OFFSETS.length}
            nz={DOMAIN.nTime}
            colormap={colormap}
            xMin={0}
            xMax={OFFSETS[OFFSETS.length - 1]}
            yMin={0}
            yMax={T_MAX_MS}
            xLabel="Offset (m)"
            yLabel="Time (ms)"
            yTicks={6}
            formatY={formatMs}
            ariaLabel="NMO-corrected common midpoint gather"
          />
        </div>

        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Stacked trace (CMP 1000 m)</div>
          {showStack ? (
            <SeismicPanel
              data={stackedTrace}
              nx={1}
              nz={DOMAIN.nTime}
              colormap={colormap}
              xMin={0}
              xMax={1}
              yMin={0}
              yMax={T_MAX_MS}
              xLabel=""
              yLabel="Time (ms)"
              yTicks={6}
              xTicks={1}
              formatY={formatMs}
              formatX={() => ""}
              ariaLabel="Stacked trace after NMO correction"
            />
          ) : (
            <div className="flex h-40 items-center justify-center rounded-md bg-[#0b1120] text-sm text-slate-500 ring-1 ring-slate-700/50">
              Press “Stack traces”
            </div>
          )}
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Flat event → traces add in phase (strong stack). Curved event → they cancel (weak stack) — the post-stack
            image below inherits that damage; the pre-stack image never made the assumption.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Post-stack migration (NMO → stack → migrate)
          </div>
          <SeismicPanel
            data={postStackImage}
            nx={MIG_GRID.nx}
            nz={MIG_GRID.nz}
            colormap={colormap}
            xMin={0}
            xMax={DOMAIN.widthM}
            yMin={0}
            yMax={DOMAIN.depthM}
            xLabel="Position x (m)"
            yLabel="Depth z (m)"
            ariaLabel="Post-stack migrated image"
          />
        </div>
        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Pre-stack migration (migrate each offset by DSR → stack images)
          </div>
          <SeismicPanel
            data={preStackImage}
            nx={MIG_GRID.nx}
            nz={MIG_GRID.nz}
            colormap={colormap}
            xMin={0}
            xMax={DOMAIN.widthM}
            yMin={0}
            yMax={DOMAIN.depthM}
            xLabel="Position x (m)"
            yLabel="Depth z (m)"
            ariaLabel="Pre-stack migrated image"
          />
        </div>
      </div>
    </div>
  );
}
