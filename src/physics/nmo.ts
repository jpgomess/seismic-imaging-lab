import { sampleAt } from "./utils";

/**
 * Normal Moveout (NMO) correction for a single CMP gather (pure TypeScript).
 * The flat-reflector event obeys t(off)^2 = t0^2 + off^2 / v^2; NMO resamples
 * each offset trace from its hyperbolic time to the zero-offset time
 * t0 = sqrt(t^2 - off^2/vn^2), flattening the event iff vn = v_true.
 */

export function nmoCorrectCmp(
  gather: Float32Array,
  offsets: Float32Array,
  nTime: number,
  dt: number,
  vnmo: number,
): Float32Array {
  const out = new Float32Array(gather.length);
  for (let io = 0; io < offsets.length; io++) {
    const off = offsets[io];
    const base = io * nTime;
    const moveout2 = (off * off) / (vnmo * vnmo);
    for (let it0 = 0; it0 < nTime; it0++) {
      const t0 = it0 * dt;
      const t = Math.sqrt(t0 * t0 + moveout2);
      out[base + it0] = sampleAt(gather, base, nTime, t / dt);
    }
  }
  return out;
}

/** Simple mean stack of a CMP gather -> one zero-offset-equivalent trace. */
export function stackCmp(gather: Float32Array, nOffsets: number, nTime: number): Float32Array {
  const stacked = new Float32Array(nTime);
  for (let io = 0; io < nOffsets; io++) {
    const base = io * nTime;
    for (let it = 0; it < nTime; it++) stacked[it] += gather[base + it];
  }
  for (let it = 0; it < nTime; it++) stacked[it] /= Math.max(1, nOffsets);
  return stacked;
}
