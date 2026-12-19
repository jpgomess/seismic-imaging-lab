import { dtauDxsZeroOffset, incidenceAngleRad } from "./geometry";

/**
 * Zero-offset Kirchhoff time/depth summation over a homogeneous velocity
 * model (pure TS, Flat32Array buffers, no allocation in the inner loop
 * beyond the returned image).
 *
 *   I(x, z) = sum_xs  W(x,z,xs) * F[d]( xs, tau(x,z,xs) )
 *   tau     = 2 * sqrt((x-xs)^2 + z^2) / v_mig          (Double Square Root, xs=xr)
 *   W       = cos(theta)  (obliquity)  if theta <= apertureMax, else 0
 *
 * The input gather must already have the phase filter F applied
 * (see wavelet.derivativeGather) when `useDerivative` semantics are wanted.
 */

export interface MigrationGrid {
  nx: number;
  nz: number;
  x0: number;
  dx: number; // m
  z0: number;
  dz: number; // m
}

export interface MigrationOptions {
  velocity: number; // v_mig, m/s
  apertureMaxDeg: number; // max incidence angle contributing to a point
  traceIndices?: Uint32Array; // subset of traces to sum (lab controls)
  traceSpacing?: number; // m, for anti-alias weighting
  dominantFrequencyHz?: number;
  antiAlias?: boolean;
}

function sampleTrace(gather: Float32Array, traceBase: number, nTime: number, tSec: number, dt: number): number {
  const pos = tSec / dt;
  if (pos < 0 || pos > nTime - 1) return 0;
  const i0 = Math.floor(pos);
  const frac = pos - i0;
  const a = gather[traceBase + i0];
  const b = frac > 0 && i0 + 1 < nTime ? gather[traceBase + i0 + 1] : a;
  return a + (b - a) * frac;
}

/**
 * Anti-alias weight: the isochron slope |dtau/dxs| sampled every dxTrace
 * aliases above f_alias = 1 / (2 * dxTrace * |dtau/dxs|). Contributions
 * whose dominant frequency exceeds f_alias are smoothly attenuated,
 * mimicking a dip/frequency-dependent Kirchhoff anti-alias filter.
 */
export function antiAliasWeight(x: number, z: number, xs: number, velocity: number, dxTrace: number, fDom: number): number {
  const slope = Math.abs(dtauDxsZeroOffset(x, z, xs, velocity)); // s/m
  if (slope < 1e-9 || dxTrace <= 0) return 1;
  const fAlias = 1 / (2 * dxTrace * slope);
  const ratio = fDom / Math.max(fAlias, 1e-6);
  return 1 / Math.sqrt(1 + ratio * ratio * ratio * ratio);
}

export function migrateZeroOffset(
  gather: Float32Array,
  nTraces: number,
  nTime: number,
  dt: number,
  traceX0: number,
  traceDx: number,
  grid: MigrationGrid,
  options: MigrationOptions,
): Float32Array {
  const image = new Float32Array(grid.nx * grid.nz);
  const apertureMax = (options.apertureMaxDeg * Math.PI) / 180;
  const traceIndices = options.traceIndices;
  const nSum = traceIndices ? traceIndices.length : nTraces;
  const v = options.velocity;

  for (let iz = 0; iz < grid.nz; iz++) {
    const z = grid.z0 + iz * grid.dz;
    // Horizontal reach of the aperture cone at this depth.
    const halfWidth = z * Math.tan(apertureMax);
    for (let ix = 0; ix < grid.nx; ix++) {
      const x = grid.x0 + ix * grid.dx;
      let acc = 0;
      for (let k = 0; k < nSum; k++) {
        const tr = traceIndices ? traceIndices[k] : k;
        const xs = traceX0 + tr * traceDx;
        const dxh = x - xs;
        if (Math.abs(dxh) > halfWidth) continue;
        const theta = incidenceAngleRad(x, z, xs);
        if (theta > apertureMax) continue;
        const r = Math.sqrt(dxh * dxh + z * z);
        let w = Math.cos(theta); // obliquity / amplitude weight (part of W)
        // Mild geometrical-spreading compensation (zero-offset 2D ~ 1/sqrt(r)).
        w *= Math.sqrt(r) / 30;
        if (options.antiAlias && options.traceSpacing && options.dominantFrequencyHz) {
          w *= antiAliasWeight(x, z, xs, v, options.traceSpacing, options.dominantFrequencyHz);
        }
        const tau = (2 * r) / v;
        const amp = sampleTrace(gather, tr * nTime, nTime, tau, dt);
        acc += w * amp;
      }
      const idx = iz * grid.nx + ix;
      // Plain stack sum (display auto-clips per panel): fold/aperture taper
      // enters through W itself, as in production Kirchhoff operators.
      image[idx] = acc;
    }
  }
  return image;
}

/** Robust display clip: 99.5th percentile of |amplitude| over a strided sample. */
export function robustClip(data: Float32Array): number {
  const stride = Math.max(1, Math.floor(data.length / 4000));
  const samples: number[] = [];
  for (let i = 0; i < data.length; i += stride) samples.push(Math.abs(data[i]));
  samples.sort((a, b) => a - b);
  const p = samples[Math.min(samples.length - 1, Math.floor(samples.length * 0.995))];
  return Math.max(p, 1e-12);
}
