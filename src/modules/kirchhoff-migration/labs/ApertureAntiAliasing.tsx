import { useMemo, useState } from "react";
import { Badge, Segmented } from "../../../components/ui/Controls";
import { ScientificSlider } from "../../../components/ui/ScientificSlider";
import { Toggle } from "../../../components/ui/Toggle";
import { ViewSource } from "../../../components/ui/ViewSource";
import { DepthPanel } from "../../../components/seismic/DepthPanel";
import { SeismicPanel } from "../../../components/seismic/SeismicPanel";
import type { ColormapName } from "../../../physics/colormaps";
import { migrateZeroOffset, type ImageGrid } from "../../../physics/kirchhoff";
import { buildZeroOffsetGather, reflectorSegment } from "../../../physics/synthetics";
import { derivativeGather } from "../../../physics/wavelets";
import { DOMAIN } from "../shared";

const BASE_DX = 12.5;
const N_TRACES = Math.round(DOMAIN.widthM / BASE_DX) + 1;
const MIG_GRID: ImageGrid = { nx: 200, nz: 140, x0: 0, dx: DOMAIN.widthM / 199, z0: 0, dz: DOMAIN.depthM / 139 };

const STEEP = { x1: 350, z1: 300, x2: 1250, z2: 980 };
const CONE_APEX = { x: 800, z: 300 + ((800 - 350) / 900) * 680 };

const CORE_CODE = `// src/physics/kirchhoff.ts — aperture cone + anti-alias taper
|theta| <= apertureMax                     // else the trace cannot vote
w *= 1 / sqrt(1 + (f_dom / f_alias)^4)      // anti-aliasing, when enabled
f_alias = 1 / (2 * dx * |dtau/dxs|)         // isochron slope vs sampling
theta_max = atan( v / (2 * f_max * dx) )    // max imageable dip`;

export function ApertureAntiAliasing() {
  const [apertureDeg, setApertureDeg] = useState(50);
  const [receiverSpacing, setReceiverSpacing] = useState(25);
  const [antiAlias, setAntiAlias] = useState(false);
  const [showCone, setShowCone] = useState(true);
  const [colormap, setColormap] = useState<ColormapName>("diverging");

  const derivative = useMemo(() => {
    const scene = [
      ...reflectorSegment(150, 620, 1850, 620, 18, 1),
      ...reflectorSegment(STEEP.x1, STEEP.z1, STEEP.x2, STEEP.z2, 18, 1),
      ...reflectorSegment(1050, 980, 1950, 980, 18, -0.8),
    ];
    const g = buildZeroOffsetGather(scene, {
      nTraces: N_TRACES,
      dxTrace: BASE_DX,
      x0Trace: 0,
      nTime: DOMAIN.nTime,
      dt: DOMAIN.dt,
      velocity: DOMAIN.vTrue,
      peakFrequencyHz: DOMAIN.peakFrequencyHz,
    });
    return derivativeGather(g, N_TRACES, DOMAIN.nTime, DOMAIN.dt);
  }, []);

  const traceIndices = useMemo(() => {
    const stride = Math.max(1, Math.round(receiverSpacing / BASE_DX));
    const idx: number[] = [];
    for (let tr = 0; tr < N_TRACES; tr += stride) idx.push(tr);
    return Uint32Array.from(idx);
  }, [receiverSpacing]);

  const image = useMemo(
    () =>
      migrateZeroOffset(derivative, N_TRACES, DOMAIN.nTime, DOMAIN.dt, 0, BASE_DX, MIG_GRID, {
        velocity: DOMAIN.vTrue,
        apertureMaxDeg: apertureDeg,
        traceIndices,
        antiAlias,
        traceSpacing: receiverSpacing,
        dominantFrequencyHz: DOMAIN.peakFrequencyHz,
      }),
    [derivative, apertureDeg, traceIndices, antiAlias, receiverSpacing],
  );

  const thetaAliasDeg = (Math.atan(DOMAIN.vTrue / (2 * DOMAIN.peakFrequencyHz * receiverSpacing)) * 180) / Math.PI;
  const effectiveMaxDip = Math.min(apertureDeg, thetaAliasDeg);
  const halfWidth = CONE_APEX.z * Math.tan((apertureDeg * Math.PI) / 180);

  return (
    <div>
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <ScientificSlider
          label="Aperture angle"
          value={apertureDeg}
          min={5}
          max={90}
          step={1}
          unit="°"
          hint="Wider aperture images steeper dips — and admits more noise."
          onChange={setApertureDeg}
        />
        <ScientificSlider
          label="Receiver spacing Δx"
          value={receiverSpacing}
          min={12.5}
          max={125}
          step={12.5}
          unit="m"
          format={(v) => v.toFixed(1)}
          hint={`${traceIndices.length} traces contribute to the sum.`}
          onChange={setReceiverSpacing}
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
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
        <Toggle
          label="Anti-aliasing filter"
          checked={antiAlias}
          hint="Dip/frequency taper: contributions whose isochron slope would alias at this Δx and 25 Hz are attenuated."
          onChange={setAntiAlias}
        />
        <Toggle label="Show aperture cone" checked={showCone} hint="Cone apex sits on the steep reflector (800 m, 640 m)." onChange={setShowCone} />
        <ViewSource code={CORE_CODE} title="Aperture + anti-aliasing weights" />
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <Badge tone="neutral">θ_max (sampling) = atan(v / 2·f·Δx) = {thetaAliasDeg.toFixed(1)}°</Badge>
        <Badge tone={effectiveMaxDip === apertureDeg ? "success" : "warning"}>
          Max imageable dip ≈ {effectiveMaxDip.toFixed(0)}° (aperture-limited)
        </Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Migrated image</div>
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
            ariaLabel="Migrated image with aperture and sampling effects"
          />
        </div>
        <DepthPanel xMax={DOMAIN.widthM} zMax={DOMAIN.depthM} title="Scene + aperture cone">
          <line x1={150} y1={620} x2={1850} y2={620} stroke="#f8fafc" strokeWidth={5} />
          <line x1={STEEP.x1} y1={STEEP.z1} x2={STEEP.x2} y2={STEEP.z2} stroke="#fbbf24" strokeWidth={5} />
          <line x1={1050} y1={980} x2={1950} y2={980} stroke="#94a3b8" strokeWidth={5} strokeDasharray="22 14" />
          {showCone ? (
            <>
              <polygon
                points={`${CONE_APEX.x},0 ${CONE_APEX.x - halfWidth},0 ${CONE_APEX.x},${CONE_APEX.z} ${CONE_APEX.x + halfWidth},0`}
                fill="rgba(59,130,246,0.20)"
                stroke="#60a5fa"
                strokeWidth={3}
              />
              <circle cx={CONE_APEX.x} cy={CONE_APEX.z} r={16} fill="#60a5fa" stroke="#0f172a" strokeWidth={4} />
            </>
          ) : null}
          <text x={170} y={590} fill="#e2e8f0" fontSize={40}>flat</text>
          <text x={430} y={330} fill="#fcd34d" fontSize={40}>steep dip ≈ 37°+</text>
        </DepthPanel>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-400">
        Narrow the aperture and the steep segment is clipped first — the flat reflector barely notices. Then widen Δx:
        sparse traces can no longer cancel the side-lobes and cross-hatched{" "}
        <strong className="text-slate-200">operator aliasing</strong> floods the steep dips. The anti-alias toggle trades
        a little steep-dip amplitude for a much cleaner stack — the everyday QC bargain.
      </p>
    </div>
  );
}
