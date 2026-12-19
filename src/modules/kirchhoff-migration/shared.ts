/** Shared synthetic-experiment constants for the Kirchhoff module (metres, seconds). */

export const DOMAIN = {
  widthM: 2000,
  depthM: 1200,
  vTrue: 2500,
  peakFrequencyHz: 25,
  nTime: 256,
  dt: 0.004, // 4 ms -> 1024 ms record
};

export const timeAxisMs = (tSec: number) => Math.round(tSec * 1000);
