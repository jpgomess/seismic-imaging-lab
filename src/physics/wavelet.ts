/**
 * Pure wavelet helpers (no React, no DOM).
 * Units: time in seconds, frequency in Hz.
 */

/** Ricker (Mexican-hat) wavelet centred at t = 0. */
export function ricker(t: number, peakFrequencyHz: number): number {
  const a = Math.PI * Math.PI * peakFrequencyHz * peakFrequencyHz * t * t;
  return (1 - 2 * a) * Math.exp(-a);
}

/**
 * Causal-free time derivative of a trace sampled uniformly in time.
 * This is the Kirchhoff phase filter F ≈ d/dt: it removes the 90° phase
 * rotation implicit in the (frequency-domain) diffraction integral.
 * `out` may alias `input` only if lengths match; a copy is safest.
 */
export function timeDerivative(input: Float32Array, dt: number): Float32Array {
  const out = new Float32Array(input.length);
  const n = input.length;
  if (n < 2) return out;
  for (let i = 0; i < n; i++) {
    const prev = input[Math.max(0, i - 1)];
    const next = input[Math.min(n - 1, i + 1)];
    out[i] = (next - prev) / (2 * dt);
  }
  return out;
}

/** Apply the derivative filter trace-by-trace to a gather stored as [itrace][itime]. */
export function derivativeGather(gather: Float32Array, nTraces: number, nTime: number, dt: number): Float32Array {
  const out = new Float32Array(gather.length);
  const trace = new Float32Array(nTime);
  for (let tr = 0; tr < nTraces; tr++) {
    const base = tr * nTime;
    for (let i = 0; i < nTime; i++) trace[i] = gather[base + i];
    const d = timeDerivative(trace, dt);
    out.set(d, base);
  }
  return out;
}
