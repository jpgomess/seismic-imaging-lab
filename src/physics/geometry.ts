/**
 * Traveltime geometry for homogeneous media (pure TS).
 * Units: metres, seconds, m/s.
 */

/** One-way traveltime from subsurface point (x, z) to a surface position xs. */
export function oneWayTime(x: number, z: number, xsurface: number, velocity: number): number {
  const dx = x - xsurface;
  return Math.sqrt(dx * dx + z * z) / velocity;
}

/**
 * Double Square Root (DSR) two-way traveltime in a homogeneous medium:
 * tau(x, z) = sqrt((x-xs)^2 + z^2)/v + sqrt((x-xr)^2 + z^2)/v.
 * For zero-offset sections xs = xr and this reduces to 2*r/v.
 * Industry KPSDM replaces this closed form with traveltime tables
 * built by ray tracing / solving the eikonal equation.
 */
export function doubleSquareRootTime(
  x: number,
  z: number,
  xs: number,
  xr: number,
  velocity: number,
): number {
  const dxs = x - xs;
  const dxr = x - xr;
  return (Math.sqrt(dxs * dxs + z * z) + Math.sqrt(dxr * dxr + z * z)) / velocity;
}

/** Incidence angle (from vertical) of the ray image-point -> surface position. */
export function incidenceAngleRad(x: number, z: number, xsurface: number): number {
  return Math.atan2(Math.abs(x - xsurface), Math.max(z, 1e-6));
}

/**
 * d(tau)/d(xsurface) for the zero-offset (xs = xr) case, in s/m.
 * Drives the operator-aliasing criterion: the isochron slope sampled
 *negatively by coarse trace spacing folds high frequencies back.
 */
export function dtauDxsZeroOffset(x: number, z: number, xsurface: number, velocity: number): number {
  const dx = x - xsurface;
  const r = Math.sqrt(dx * dx + z * z);
  return r > 0 ? (-2 * dx) / (velocity * r) : 0;
}
