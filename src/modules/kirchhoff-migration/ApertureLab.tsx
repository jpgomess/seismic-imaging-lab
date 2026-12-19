import { useMemo, useState } from "react";
import { Card, Segmented } from "../../components/ui/Controls";
import { Slider } from "../../components/ui/Slider";
import { Toggle } from "../../components/ui/Toggle";
import { SeismicPanel } from "../../components/seismic/SeismicPanel";
import type { ColormapName } from "../../physics/colormap";
import { migrateZeroOffset, type MigrationGrid } from "../../physics/kirchhoff";
import { buildZeroOffsetGather, reflectorSegment } from "../../physics/synthetics";
import { derivativeGather } from "../../physics/wavelet";
import { DOMAIN } from "./shared";

const BASE_DX = 12.5;
const N_TRACES = Math.round(DOMAIN.widthM / BASE_DX) + 1; // 161
const MIG_GRID: MigrationGrid = { nx: 200, nz: 140, x0: 0, dx: DOMAIN.widthM / 199, z0: 0, dz: DOMAIN.depthM / 139 };

export function ApertureLab() {
  const [apertureDeg, setApertureDeg] = useState(45);
  const [receiverSpacing, setReceiverSpacing] = useState(25);
  const [antiAlias, setAntiAlias] = useState(false);
  const [colormap, setColormap] = useState<ColormapName>("diverging");

  const derivative = useMemo(() => {
    const scene = [
      ...reflectorSegment(150, 620, 1850, 620, 18, 1), // flat reflector
      ...reflectorSegment(350, 300, 1250, 980, 18, 1), // steep dip (~37°)
      ...reflectorSegment(1050, 980, 1950, 980, 18, -0.8), // deeper flat, opposite polarity
    ];
    const gather = buildZeroOffsetGather(scene, {
      nTraces: N_TRACES,
      dxTrace: BASE_DX,
      x0Trace: 0,
      nTime: DOMAIN.nTime,
      dt: DOMAIN.dt,
      velocity: DOMAIN.vTrue,
      peakFrequencyHz: DOMAIN.peakFrequencyHz,
    });
    return derivativeGather(gather, N_TRACES, DOMAIN.nTime, DOMAIN.dt);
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

  return (
    <Card>
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Slider
          label="Aperture max. angle"
          value={apertureDeg}
          min={10}
          max={75}
          step={1}
          unit="°"
          hint="Wider aperture images steeper dips — and admits more noise."
          onChange={setApertureDeg}
        />
        <Slider
          label="Receiver spacing Δx"
          value={receiverSpacing}
          min={12.5}
          max={125}
          step={12.5}
          unit="m"
          format={(v) => `${v.toFixed(1)}`}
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

      <div className="mb-4">
        <Toggle
          label="Anti-aliasing filter"
          checked={antiAlias}
          hint="Dip/frequency-dependent taper: contributions whose isochron slope would alias at this Δx and 25 Hz are attenuated before stacking."
          onChange={setAntiAlias}
        />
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
      />

      <p className="mt-3 text-sm leading-relaxed text-slate-400">
        Narrow the aperture and the steep segment is clipped first — the flat reflector barely notices. Then widen Δx:
        sparse traces can no longer cancel the side-lobes, and cross-hatched <strong className="text-slate-200">operator-aliasing</strong> noise
        floods the image (worst away from vertical). The anti-alias toggle trades a little steep-dip amplitude for a
        much cleaner stack — the everyday QC bargain.
      </p>
    </Card>
  );
}
