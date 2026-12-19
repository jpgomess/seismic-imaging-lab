/**
 * Source wavelets and the Kirchhoff phase filter (pure TypeScript).
 * Units: seconds, Hz.
 */

/**
 * Ricker (Mexican-hat) wavelet centred at t = 0 with peak frequency fp.
 * Zero-phase and symmetric; the workhorse source wavelet of migration demos.
 */
export function ricker(t: number, fp: number): number {
  const a = Math.PI * Math.PI * fp * fp * t * t;
  return (1 - 2 * a) * Math.exp(-a);
}

/**
 * Time derivative of a uniformly sampled trace (central differences).
 * Kirchhoff's integral needs this 90° phase correction — without it every
 * reflector wears a false shadow beside the true event.
 */
export function derivativeTrace(input: Float32Array, dt: number): Float32Array {
  const out = new Float32Array(input.length);
  const n = input.length;
  for (let i = 0; i < n; i++) {
    const prev = input[Math.max(0, i - 1)];
    const next = input[Math.min(n - 1, i + 1)];
    out[i] = (next - prev) / (2 * dt);
  }
  return out;
}

/** Apply `derivativeTrace` to every trace of a [trace][time] gather. */
export function derivativeGather(gather: Float32Array, nTraces: number, nTime: number, dt: number): Float32Array {
  const out = new Float32Array(gather.length);
  const trace = new Float32Array(nTime);
  for (let tr = 0; tr < nTraces; tr++) {
    const base = tr * nTime;
    for (let i = 0; i < nTime; i++) trace[i] = gather[base + i];
    out.set(derivativeTrace(trace, dt), base);
  }
  return out;
}
