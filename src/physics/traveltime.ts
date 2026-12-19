/**
 * Traveltime engines (pure TypeScript). Units: metres, seconds, m/s.
 */

/**
 * Zero-offset two-way traveltime from image point (x0, z0) to a coincident
 * source/receiver at surface position x, in a homogeneous medium.
 * This is the round trip down to the point and back; in the exploding
 * reflector model it is exactly twice the one-way time.
 */
export function traveltimeZeroOffset(x: number, x0: number, z0: number, v: number): number {
  const dx = x - x0;
  return (2 / v) * Math.sqrt(dx * dx + z0 * z0);
}

/**
 * Double Square Root (DSR) pre-stack traveltime: source leg image point ->
 * source position xs plus receiver leg image point -> receiver position xr.
 * Reduces to the zero-offset formula when xs = xr.
 */
export function doubleSquareRoot(xs: number, xr: number, x0: number, z0: number, v: number): number {
  const ds = xs - x0;
  const dr = xr - x0;
  return (Math.sqrt(ds * ds + z0 * z0) + Math.sqrt(dr * dr + z0 * z0)) / v;
}

/** One-way traveltime from point (x0, z0) to surface position x (exploding reflector). */
export function oneWayTime(x: number, x0: number, z0: number, v: number): number {
  const dx = x - x0;
  return Math.sqrt(dx * dx + z0 * z0) / v;
}

/** Incidence angle from vertical of the ray image-point -> surface position. */
export function incidenceAngleRad(x: number, z: number, xsurface: number): number {
  return Math.atan2(Math.abs(x - xsurface), Math.max(z, 1e-6));
}

/**
 * d(tau)/d(xsurface) for zero-offset geometry (s/m) — the isochron slope
 * that drives operator aliasing at coarse trace spacing.
 */
export function dtauDxsZeroOffset(x: number, z: number, xsurface: number, v: number): number {
  const dx = x - xsurface;
  const r = Math.sqrt(dx * dx + z * z);
  return r > 0 ? (-2 * dx) / (v * r) : 0;
}

export interface TwoLayerRay {
  time: number; // one-way seconds image point -> surface
  interfaceX: number; // x where the ray crosses the interface
}

/**
 * One-way ray from a subsurface point below a horizontal velocity interface
 * (depth `zi`, v1 above / v2 below) to a surface position `xs`, honouring
 * Snell's law sin(theta1)/v1 = sin(theta2)/v2. The crossing point is found
 * by Fermat bisection: the ray parameter p must be equal in both layers.
 * Falls back to the straight homogeneous ray when v1 === v2.
 */
export function twoLayerRay(
  x0: number,
  z0: number,
  xs: number,
  zi: number,
  v1: number,
  v2: number,
): TwoLayerRay {
  if (z0 <= zi) {
    // Point above the interface: it never enters layer 2.
    const dx = xs - x0;
    return { time: Math.sqrt(dx * dx + z0 * z0) / v1, interfaceX: xs };
  }
  if (v1 === v2) {
    const dx = xs - x0;
    return { time: Math.sqrt(dx * dx + z0 * z0) / v1, interfaceX: xs + ((x0 - xs) * zi) / z0 };
  }
  const pOf = (xi: number): number => {
    const d1x = xi - xs;
    const d2x = x0 - xi;
    const s1 = d1x / Math.sqrt(d1x * d1x + zi * zi);
    const s2 = d2x / Math.sqrt(d2x * d2x + (z0 - zi) * (z0 - zi));
    return s1 / v1 - s2 / v2;
  };
  let lo = Math.min(xs, x0);
  let hi = Math.max(xs, x0);
  // p(lo) and p(hi) bracket zero when xs != x0; guard the degenerate case.
  let xi = (lo + hi) / 2;
  if (xs !== x0) {
    for (let it = 0; it < 48; it++) {
      xi = (lo + hi) / 2;
      const p = pOf(xi);
      // p increases with xi; keep the half that still brackets the root.
      if ((p > 0 && xs < x0) || (p < 0 && xs > x0)) hi = xi;
      else lo = xi;
    }
  }
  const d1x = xi - xs;
  const d2x = x0 - xi;
  const time =
    Math.sqrt(d1x * d1x + zi * zi) / v1 + Math.sqrt(d2x * d2x + (z0 - zi) * (z0 - zi)) / v2;
  return { time, interfaceX: xi };
}

/** Two-way zero-offset traveltime through the two-layer model (down + up, reciprocal). */
export function traveltimeTwoLayer(x: number, x0: number, z0: number, zi: number, v1: number, v2: number): number {
  return 2 * twoLayerRay(x0, z0, x, zi, v1, v2).time;
}
