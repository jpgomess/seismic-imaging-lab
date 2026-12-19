import { useMemo, useState } from "react";
import { ScientificSlider } from "../../../components/ui/ScientificSlider";
import { ViewSource } from "../../../components/ui/ViewSource";
import { DepthPanel } from "../../../components/seismic/DepthPanel";
import { SeismicPanel } from "../../../components/seismic/SeismicPanel";
import { traveltimeTwoLayer, twoLayerRay } from "../../../physics/traveltime";
import { DOMAIN } from "../shared";

const SURFACE = Array.from({ length: 41 }, (_, i) => i * 50); // 0..2000 m
const TABLE_DEPTHS = 51; // rows: image-point depth 0..1000 m

const CORE_CODE = `// src/physics/traveltime.ts — Snell ray through a velocity interface
// Fermat: the ray parameter p = sin(theta)/v is equal in both layers.
for surface position xs:
  bisect interface crossing xi until  sin(theta1)/v1 == sin(theta2)/v2
  tau = dist(point, xi)/v2 + dist(xi, xs)/v1
// Production KPSDM pre-computes exactly this, for every image point:
// the traveltime table. One table per image point, terabytes per survey.`;

export function TraveltimeTable() {
  const [v1, setV1] = useState(1800);
  const [v2, setV2] = useState(3200);
  const [zi, setZi] = useState(500);
  const [point, setPoint] = useState({ x: 1000, z: 800 });

  const curve = useMemo(() => {
    const layered: [number, number][] = [];
    const homogeneous: [number, number][] = [];
    for (const xs of SURFACE) {
      layered.push([xs, traveltimeTwoLayer(xs, point.x, point.z, zi, v1, v2) * 1000]);
      homogeneous.push([xs, traveltimeTwoLayer(xs, point.x, point.z, zi, v1, v1) * 1000]);
    }
    return { layered, homogeneous };
  }, [point, zi, v1, v2]);

  const table = useMemo(() => {
    const nx = SURFACE.length;
    const nz = TABLE_DEPTHS;
    const data = new Float32Array(nx * nz);
    for (let iz = 0; iz < nz; iz++) {
      const z = (iz / (nz - 1)) * 1000;
      for (let ix = 0; ix < nx; ix++) {
        data[iz * nx + ix] = traveltimeTwoLayer(SURFACE[ix], point.x, z, zi, v1, v2) * 1000;
      }
    }
    return { data, nx, nz, maxMs: Math.max(...curve.layered.map((p) => p[1])) * 1.15 };
  }, [point, zi, v1, v2, curve]);

  const rays = useMemo(() => {
    return SURFACE.filter((_, i) => i % 5 === 0).map((xs) => {
      const ray = twoLayerRay(point.x, point.z, xs, zi, v1, v2);
      return { xs, xi: ray.interfaceX, timeMs: ray.time * 2000 };
    });
  }, [point, zi, v1, v2]);

  const tMax = Math.max(...curve.layered.map((p) => p[1]), ...curve.homogeneous.map((p) => p[1])) * 1.08;
  const poly = (pts: [number, number][]) =>
    pts.map(([x, t]) => `${(x / DOMAIN.widthM) * 1000},${1000 - (t / tMax) * 900}`).join(" ");

  return (
    <div>
      <div className="mb-4 grid gap-4 sm:grid-cols-4">
        <ScientificSlider label="Layer 1 velocity v₁ (above interface)" value={v1} min={1500} max={2600} step={25} unit="m/s" onChange={setV1} />
        <ScientificSlider label="Layer 2 velocity v₂ (below)" value={v2} min={2200} max={4200} step={25} unit="m/s" onChange={setV2} />
        <ScientificSlider label="Interface depth" value={zi} min={250} max={750} step={25} unit="m" onChange={setZi} />
        <div className="flex items-end pb-1">
          <ViewSource code={CORE_CODE} title="Two-layer Snell ray tracing" />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <DepthPanel
          xMax={DOMAIN.widthM}
          zMax={1000}
          title="Velocity model — click / drag the image point"
          interactive
          onPointerDown={(x, z) => setPoint({ x: Math.max(60, Math.min(1940, x)), z: Math.max(80, Math.min(980, z)) })}
          onPointerMove={(x, z) => setPoint({ x: Math.max(60, Math.min(1940, x)), z: Math.max(80, Math.min(980, z)) })}
        >
          <rect x={0} y={0} width={DOMAIN.widthM} height={zi} fill="rgba(226,232,240,0.10)" />
          <rect x={0} y={zi} width={DOMAIN.widthM} height={1000 - zi} fill="rgba(59,130,246,0.18)" />
          <line x1={0} y1={zi} x2={DOMAIN.widthM} y2={zi} stroke="#f8fafc" strokeWidth={4} />
          <text x={40} y={90} fill="#cbd5e1" fontSize={44}>v₁ = {v1} m/s</text>
          <text x={40} y={zi + 95} fill="#93c5fd" fontSize={44}>v₂ = {v2} m/s</text>
          {rays.map((r, i) => (
            <polyline
              key={i}
              points={`${r.xs},0 ${r.xi},${zi} ${point.x},${point.z}`}
              fill="none"
              stroke="#fbbf24"
              strokeWidth={2.5}
              opacity={0.75}
            />
          ))}
          <circle cx={point.x} cy={point.z} r={30} fill="#f43f5e" stroke="#fecdd3" strokeWidth={6} />
          <text x={point.x + 48} y={point.z + 14} fill="#fda4af" fontSize={42} fontWeight={600}>
            image point ({Math.round(point.x)} m, {Math.round(point.z)} m)
          </text>
        </DepthPanel>

        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Traveltime curve τ(x)</div>
          <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="h-auto w-full rounded-md bg-[#0b1120] ring-1 ring-slate-700/50" role="img" aria-label="Traveltime curve for the selected image point">
            {[0, 0.25, 0.5, 0.75, 1].map((f) => (
              <g key={f}>
                <line x1={0} y1={1000 - f * 900} x2={1000} y2={1000 - f * 900} stroke="#334155" strokeWidth={1.5} opacity={0.55} />
                <text x={14} y={1000 - f * 900 - 12} fill="#94a3b8" fontSize={34} fontFamily="ui-monospace, monospace">
                  {Math.round(f * tMax)} ms
                </text>
              </g>
            ))}
            <polyline points={poly(curve.homogeneous)} fill="none" stroke="#94a3b8" strokeWidth={3} strokeDasharray="12 9" />
            <polyline points={poly(curve.layered)} fill="none" stroke="#60a5fa" strokeWidth={4.5} />
            <text x={600} y={150} fill="#93c5fd" fontSize={38} fontWeight={600}>two-layer (Snell)</text>
            <text x={600} y={205} fill="#94a3b8" fontSize={34}>homogeneous v₁ (dashed)</text>
            <text x={480} y={960} fill="#94a3b8" fontSize={34} fontFamily="ui-monospace, monospace">surface position (m) 0 → 2000</text>
          </svg>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            The fast lower layer pulls the curve flatter and earlier — the homogeneous assumption would migrate this
            point to the wrong place with the wrong curvature.
          </p>
        </div>

        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Traveltime table τ(surface x, image depth) at x₀ = {Math.round(point.x)} m
          </div>
          <SeismicPanel
            data={table.data}
            nx={table.nx}
            nz={table.nz}
            colormap="sequential"
            clip={table.maxMs}
            xMin={0}
            xMax={DOMAIN.widthM}
            yMin={0}
            yMax={1000}
            xLabel="Surface position x (m)"
            yLabel="Image-point depth (m)"
            ariaLabel="Traveltime table as a function of surface position and image depth"
          />
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            One horizontal slice of this table (at the selected depth) is exactly the curve in the middle panel.
            Production tables repeat it for every image point — terabytes per 3D survey.
          </p>
        </div>
      </div>
    </div>
  );
}
