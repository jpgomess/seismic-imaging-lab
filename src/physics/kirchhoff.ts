import { dtauDxsZeroOffset, incidenceAngleRad } from "./traveltime";
import { sampleAt } from "./utils";

/**
 * Kirchhoff summation kernels (pure TypeScript, Float32Array, no allocation
 * in the inner loop).
 *
 *   I(x, z) = sum  W * F[d]( tau_s(x,z) + tau_r(x,z) )
 *
 * Inputs are expected to already carry the phase filter F = d/dt
 * (see wavelets.derivativeGather) when derivative semantics are wanted.
 */

export interface ImageGrid {
  nx: number;
  nz: number;
  x0: number;
  dx: number;
  z0: number;
  dz: number;
}

export interface MigrationOptions {
  velocity: number;
  apertureMaxDeg: number;
  traceIndices?: Uint32Array;
  traceSpacing?: number;
  dominantFrequencyHz?: number;
  antiAlias?: boolean;
}

/**
 * Dip/frequency anti-alias weight. The isochron slope |dtau/dxs| sampled
 * every dx aliases above f_alias = 1 / (2 * dx * |dtau/dxs|); contributions
 * above that frequency are smoothly attenuated, mimicking the dip filter
 * used on production Kirchhoff operators.
 */
export function antiAliasWeight(x: number, z: number, xs: number, v: number, dx: number, fDom: number): number {
  const slope = Math.abs(dtauDxsZeroOffset(x, z, xs, v));
  if (slope < 1e-9 || dx <= 0) return 1;
  const fAlias = 1 / (2 * dx * slope);
  const ratio = fDom / Math.max(fAlias, 1e-6);
  return 1 / Math.sqrt(1 + ratio * ratio * ratio * ratio);
}

function obliquityWeight(x: number, z: number, xsurface: number): number {
  const theta = incidenceAngleRad(x, z, xsurface);
  return Math.cos(theta);
}

/** Zero-offset Kirchhoff summation over a homogeneous velocity model. */
export function migrateZeroOffset(
  gather: Float32Array,
  nTraces: number,
  nTime: number,
  dt: number,
  traceX0: number,
  traceDx: number,
  grid: ImageGrid,
  options: MigrationOptions,
): Float32Array {
  const image = new Float32Array(grid.nx * grid.nz);
  const apertureMax = (options.apertureMaxDeg * Math.PI) / 180;
  const indices = options.traceIndices;
  const nSum = indices ? indices.length : nTraces;
  const v = options.velocity;
  for (let iz = 0; iz < grid.nz; iz++) {
    const z = grid.z0 + iz * grid.dz;
    const halfWidth = z * Math.tan(apertureMax);
    for (let ix = 0; ix < grid.nx; ix++) {
      const x = grid.x0 + ix * grid.dx;
      let acc = 0;
      for (let k = 0; k < nSum; k++) {
        const tr = indices ? indices[k] : k;
        const xs = traceX0 + tr * traceDx;
        const dxh = x - xs;
        if (Math.abs(dxh) > halfWidth) continue;
        const r = Math.sqrt(dxh * dxh + z * z);
        let w = obliquityWeight(x, z, xs) * (Math.sqrt(r) / 30);
        if (options.antiAlias && options.traceSpacing && options.dominantFrequencyHz) {
          w *= antiAliasWeight(x, z, xs, v, options.traceSpacing, options.dominantFrequencyHz);
        }
        acc += w * sampleAt(gather, tr * nTime, nTime, ((2 * r) / v) / dt);
      }
      image[iz * grid.nx + ix] = acc;
    }
  }
  return image;
}

export interface PrestackMigrationInput {
  /** [midpoint][offset][time] dataset (already derivative-filtered if desired). */
  data: Float32Array;
  midpoints: Float32Array;
  offsets: Float32Array;
  nTime: number;
  dt: number;
}

/**
 * Pre-stack Kirchhoff summation: every (midpoint, offset) trace samples the
 * image point at its own DSR time, then images are stacked — the essence of
 * KPSDM. Aperture is limited symmetrically by incidence angle on both legs.
 */
export function migratePrestack(input: PrestackMigrationInput, grid: ImageGrid, velocity: number, apertureMaxDeg: number): Float32Array {
  const { data, midpoints, offsets, nTime, dt } = input;
  const nMid = midpoints.length;
  const nOff = offsets.length;
  const image = new Float32Array(grid.nx * grid.nz);
  const apertureMax = (apertureMaxDeg * Math.PI) / 180;
  for (let iz = 0; iz < grid.nz; iz++) {
    const z = grid.z0 + iz * grid.dz;
    for (let ix = 0; ix < grid.nx; ix++) {
      const x = grid.x0 + ix * grid.dx;
      let acc = 0;
      for (let im = 0; im < nMid; im++) {
        const mid = midpoints[im];
        for (let io = 0; io < nOff; io++) {
          const half = offsets[io] / 2;
          const xs = mid - half;
          const xr = mid + half;
          if (incidenceAngleRad(x, z, xs) > apertureMax || incidenceAngleRad(x, z, xr) > apertureMax) continue;
          const ds = x - xs;
          const dr = x - xr;
          const tau = (Math.sqrt(ds * ds + z * z) + Math.sqrt(dr * dr + z * z)) / velocity;
          const w = obliquityWeight(x, z, xs) * obliquityWeight(x, z, xr);
          acc += w * sampleAt(data, (im * nOff + io) * nTime, nTime, tau / dt);
        }
      }
      image[iz * grid.nx + ix] = acc;
    }
  }
  return image;
}
