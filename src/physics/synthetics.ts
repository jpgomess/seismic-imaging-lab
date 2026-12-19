import { doubleSquareRoot, traveltimeZeroOffset } from "./traveltime";
import { ricker } from "./wavelets";

/**
 * Synthetic data generation (pure TypeScript).
 * Reflectors are Huygens crowds of point scatterers: every scatterer puts a
 * Ricker wavelet on every trace at its own traveltime, and the traces are
 * the superposition — exactly what real recording does with wavefronts.
 */

export interface Diffractor {
  x: number;
  z: number;
  amplitude: number;
}

export interface ZeroOffsetSpec {
  nTraces: number;
  dxTrace: number;
  x0Trace: number;
  nTime: number;
  dt: number;
  velocity: number;
  peakFrequencyHz: number;
}

function addWavelet(gather: Float32Array, base: number, nTime: number, dt: number, tau: number, amp: number, fp: number): void {
  const support = Math.ceil(2.5 / (fp * dt));
  const centre = tau / dt;
  const i0 = Math.max(0, Math.floor(centre) - support);
  const i1 = Math.min(nTime - 1, Math.ceil(centre) + support);
  for (let it = i0; it <= i1; it++) {
    gather[base + it] += amp * ricker(it * dt - tau, fp);
  }
}

/** Zero-offset gather [trace][time] from a set of point scatterers. */
export function buildZeroOffsetGather(scatterers: Diffractor[], spec: ZeroOffsetSpec): Float32Array {
  const { nTraces, dxTrace, x0Trace, nTime, dt, velocity, peakFrequencyHz } = spec;
  const gather = new Float32Array(nTraces * nTime);
  for (let tr = 0; tr < nTraces; tr++) {
    const xs = x0Trace + tr * dxTrace;
    const base = tr * nTime;
    for (const d of scatterers) {
      addWavelet(gather, base, nTime, dt, traveltimeZeroOffset(xs, d.x, d.z, velocity), d.amplitude, peakFrequencyHz);
    }
  }
  return gather;
}

/** Scatterers evenly spaced along a straight reflector segment. */
export function reflectorSegment(x1: number, z1: number, x2: number, z2: number, spacing: number, amplitude: number): Diffractor[] {
  const length = Math.hypot(x2 - x1, z2 - z1);
  const n = Math.max(2, Math.round(length / spacing) + 1);
  const points: Diffractor[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    points.push({ x: x1 + (x2 - x1) * t, z: z1 + (z2 - z1) * t, amplitude });
  }
  return points;
}

/** Depth of segment (x1,z1)->(x2,z2) at x; NaN outside the segment. */
export function segmentDepthAt(x: number, x1: number, z1: number, x2: number, z2: number): number {
  if (x < Math.min(x1, x2) || x > Math.max(x1, x2)) return Number.NaN;
  return z1 + ((x - x1) / (x2 - x1)) * (z2 - z1);
}

export interface PrestackSpec {
  midpoints: Float32Array; // m
  offsets: Float32Array; // m (source-receiver separation)
  nTime: number;
  dt: number;
  velocity: number;
  peakFrequencyHz: number;
}

/**
 * Pre-stack dataset [midpoint][offset][time]: source at mid - off/2,
 * receiver at mid + off/2, DSR times to every scatterer.
 */
export function buildPrestackDataset(scatterers: Diffractor[], spec: PrestackSpec): Float32Array {
  const nMid = spec.midpoints.length;
  const nOff = spec.offsets.length;
  const data = new Float32Array(nMid * nOff * spec.nTime);
  for (let im = 0; im < nMid; im++) {
    const mid = spec.midpoints[im];
    for (let io = 0; io < nOff; io++) {
      const off = spec.offsets[io];
      const xs = mid - off / 2;
      const xr = mid + off / 2;
      const base = (im * nOff + io) * spec.nTime;
      for (const d of scatterers) {
        addWavelet(data, base, spec.nTime, spec.dt, doubleSquareRoot(xs, xr, d.x, d.z, spec.velocity), d.amplitude, spec.peakFrequencyHz);
      }
    }
  }
  return data;
}

/** Single CMP gather [offset][time] for a flat reflector (one scatterer below the midpoint). */
export function buildCmpGather(midpoint: number, depth: number, offsets: Float32Array, spec: Omit<ZeroOffsetSpec, "nTraces" | "dxTrace" | "x0Trace">): Float32Array {
  const { nTime, dt, velocity, peakFrequencyHz } = spec;
  const gather = new Float32Array(offsets.length * nTime);
  for (let io = 0; io < offsets.length; io++) {
    const half = offsets[io] / 2;
    const tau = doubleSquareRoot(midpoint - half, midpoint + half, midpoint, depth, velocity);
    addWavelet(gather, io * nTime, nTime, dt, tau, 1, peakFrequencyHz);
  }
  return gather;
}
