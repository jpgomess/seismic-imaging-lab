import { doubleSquareRootTime } from "./geometry";
import { ricker } from "./wavelet";

/**
 * Synthetic zero-offset gathers from point diffractors (pure TS).
 * A reflector is modelled (Huygens) as a set of point scatterers with
 * polarity/amplitude weights; each contributes a Ricker wavelet placed
 * at its zero-offset two-way time tau = 2*sqrt((x-xs)^2 + z^2)/v_true.
 */

export interface Diffractor {
  x: number; // m
  z: number; // m (depth, positive down)
  amplitude: number; // signed reflectivity-like weight
}

export interface GatherSpec {
  nTraces: number;
  dxTrace: number; // m between traces
  x0Trace: number; // m, position of first trace
  nTime: number;
  dt: number; // s
  velocity: number; // m/s (true medium)
  peakFrequencyHz: number;
}

/** Build a zero-offset time gather. Layout: Float32Array [trace * nTime + it]. */
export function buildZeroOffsetGather(diffractors: Diffractor[], spec: GatherSpec): Float32Array {
  const { nTraces, dxTrace, x0Trace, nTime, dt, velocity, peakFrequencyHz } = spec;
  const gather = new Float32Array(nTraces * nTime);
  const halfWavelet = Math.ceil(2.5 / (peakFrequencyHz * dt)); // ~support of Ricker
  for (let tr = 0; tr < nTraces; tr++) {
    const xs = x0Trace + tr * dxTrace;
    const base = tr * nTime;
    for (const d of diffractors) {
      const tau = doubleSquareRootTime(d.x, d.z, xs, xs, velocity);
      const centre = tau / dt;
      const i0 = Math.max(0, Math.floor(centre) - halfWavelet);
      const i1 = Math.min(nTime - 1, Math.ceil(centre) + halfWavelet);
      for (let it = i0; it <= i1; it++) {
        gather[base + it] += d.amplitude * ricker(it * dt - tau, peakFrequencyHz);
      }
    }
  }
  return gather;
}

/** Scatterers evenly spaced along a straight reflector segment (x1,z1)->(x2,z2). */
export function reflectorSegment(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  spacing: number,
  amplitude: number,
): Diffractor[] {
  const length = Math.hypot(x2 - x1, z2 - z1);
  const n = Math.max(2, Math.round(length / spacing) + 1);
  const points: Diffractor[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    points.push({ x: x1 + (x2 - x1) * t, z: z1 + (z2 - z1) * t, amplitude });
  }
  return points;
}

/** Transpose a trace-major gather to row-major [time][trace] for rendering. */
export function transposeGather(gather: Float32Array, nTraces: number, nTime: number): Float32Array {
  const out = new Float32Array(gather.length);
  for (let tr = 0; tr < nTraces; tr++) {
    for (let it = 0; it < nTime; it++) {
      out[it * nTraces + tr] = gather[tr * nTime + it];
    }
  }
  return out;
}

/** Depth of a dipping plane at x for segment (x1,z1)->(x2,z2); NaN outside. */
export function segmentDepthAt(x: number, x1: number, z1: number, x2: number, z2: number): number {
  if (x < Math.min(x1, x2) || x > Math.max(x1, x2)) return Number.NaN;
  const t = (x - x1) / (x2 - x1);
  return z1 + (z2 - z1) * t;
}
