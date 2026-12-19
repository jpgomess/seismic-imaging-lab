/** Seismic colourmaps as 256-entry RGB LUTs (pure TS, no DOM). */

export type ColormapName = "diverging" | "gray";

export interface RgbLut {
  r: Uint8Array;
  g: Uint8Array;
  b: Uint8Array;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function buildDiverging(): RgbLut {
  // Negative: deep blue -> white -> positive: white -> brick red.
  const neg: [number, number, number][] = [
    [18, 48, 120],
    [38, 102, 174],
    [122, 178, 222],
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
    const t = i / 255; // 0 = most negative, 0.5 = zero, 1 = most positive
    let c: [number, number, number];
    if (t < 0.5) {
      const s = t * 2;
      const k = Math.min(2, Math.floor(s * 3));
      const f = s * 3 - k;
      const a = neg[k];
      const b = neg[k + 1];
      c = [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
    } else {
      const s = (t - 0.5) * 2;
      const k = Math.min(2, Math.floor(s * 3));
      const f = s * 3 - k;
      const a = pos[k];
      const b = pos[k + 1];
      c = [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
    }
    lut.r[i] = Math.round(c[0]);
    lut.g[i] = Math.round(c[1]);
    lut.b[i] = Math.round(c[2]);
  }
  return lut;
}

function buildGray(): RgbLut {
  const lut: RgbLut = { r: new Uint8Array(256), g: new Uint8Array(256), b: new Uint8Array(256) };
  for (let i = 0; i < 256; i++) {
    // t=0 (negative) is dark, t=1 (positive) is bright — classic seismic B/W.
    lut.r[i] = i;
    lut.g[i] = i;
    lut.b[i] = i;
  }
  return lut;
}

const cache = new Map<ColormapName, RgbLut>();

export function getColormap(name: ColormapName): RgbLut {
  const hit = cache.get(name);
  if (hit) return hit;
  const lut = name === "diverging" ? buildDiverging() : buildGray();
  cache.set(name, lut);
  return lut;
}

/** Map a normalised value in [-1, 1] to an LUT index. */
export function lutIndex(normalised: number): number {
  const clamped = Math.max(-1, Math.min(1, normalised));
  return Math.round((clamped + 1) * 0.5 * 255);
}
