/** Seismic and model colourmaps as 256-entry RGB LUTs (pure TypeScript). */

export type ColormapName = "diverging" | "gray" | "sequential";

export interface RgbLut {
  r: Uint8Array;
  g: Uint8Array;
  b: Uint8Array;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function ramp(stops: [number, number, number][], t: number): [number, number, number] {
  const s = Math.max(0, Math.min(0.999999, t));
  const k = Math.min(stops.length - 2, Math.floor(s * (stops.length - 1)));
  const f = s * (stops.length - 1) - k;
  const a = stops[k];
  const b = stops[k + 1];
  return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
}

function buildDiverging(): RgbLut {
  // t=0 most negative (deep blue) -> white at zero -> brick red (most positive).
  const neg: [number, number, number][] = [
    [16, 42, 110],
    [32, 96, 168],
    [118, 174, 222],
    [245, 245, 245],
  ];
  const pos: [number, number, number][] = [
    [245, 245, 245],
    [248, 196, 160],
    [216, 84, 52],
    [128, 18, 20],
  ];
  const lut: RgbLut = { r: new Uint8Array(256), g: new Uint8Array(256), b: new Uint8Array(256) };
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    const c = t < 0.5 ? ramp(neg, t * 2) : ramp(pos, (t - 0.5) * 2);
    lut.r[i] = Math.round(c[0]);
    lut.g[i] = Math.round(c[1]);
    lut.b[i] = Math.round(c[2]);
  }
  return lut;
}

function buildGray(): RgbLut {
  const lut: RgbLut = { r: new Uint8Array(256), g: new Uint8Array(256), b: new Uint8Array(256) };
  for (let i = 0; i < 256; i++) {
    lut.r[i] = i;
    lut.g[i] = i;
    lut.b[i] = i;
  }
  return lut;
}

function buildSequential(): RgbLut {
  // Slow (pale) -> fast (deep blue): velocity-model friendly ramp.
  const stops: [number, number, number][] = [
    [241, 245, 249],
    [186, 220, 245],
    [96, 165, 230],
    [30, 80, 170],
    [12, 32, 92],
  ];
  const lut: RgbLut = { r: new Uint8Array(256), g: new Uint8Array(256), b: new Uint8Array(256) };
  for (let i = 0; i < 256; i++) {
    const c = ramp(stops, i / 255);
    lut.r[i] = Math.round(c[0]);
    lut.g[i] = Math.round(c[1]);
    lut.b[i] = Math.round(c[2]);
  }
  return lut;
}

const cache = new Map<ColormapName, RgbLut>();

export function getColormap(name: ColormapName): RgbLut {
  const hit = cache.get(name);
  if (hit) return hit;
  const lut = name === "diverging" ? buildDiverging() : name === "gray" ? buildGray() : buildSequential();
  cache.set(name, lut);
  return lut;
}

/** Map a normalised value in [-1, 1] to an LUT index. */
export function lutIndex(normalised: number): number {
  const clamped = Math.max(-1, Math.min(1, normalised));
  return Math.round((clamped + 1) * 0.5 * 255);
}
