/** Small numerical helpers shared by the physics layer (pure TypeScript). */

/** Linear interpolation of trace `base` at continuous time position `pos` (samples). */
export function sampleAt(trace: Float32Array, base: number, nTime: number, pos: number): number {
  if (pos < 0 || pos > nTime - 1) return 0;
  const i0 = Math.floor(pos);
  const frac = pos - i0;
  const a = trace[base + i0];
  const b = frac > 0 && i0 + 1 < nTime ? trace[base + i0 + 1] : a;
  return a + (b - a) * frac;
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

/** Transpose a trace-major gather [trace][time] to row-major [time][trace] for rendering. */
export function transposeGather(gather: Float32Array, nTraces: number, nTime: number): Float32Array {
  const out = new Float32Array(gather.length);
  for (let tr = 0; tr < nTraces; tr++) {
    for (let it = 0; it < nTime; it++) {
      out[it * nTraces + tr] = gather[tr * nTime + it];
    }
  }
  return out;
}
