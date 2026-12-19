import { describe, expect, it } from "vitest";
import { migrateZeroOffset, type ImageGrid } from "./kirchhoff";
import { nmoCorrectCmp } from "./nmo";
import { buildCmpGather, buildZeroOffsetGather } from "./synthetics";
import { doubleSquareRoot, traveltimeTwoLayer, traveltimeZeroOffset, twoLayerRay } from "./traveltime";
import { derivativeGather, ricker } from "./wavelets";

describe("ricker wavelet", () => {
  it("peaks at t = 0 with unit amplitude", () => {
    expect(ricker(0, 25)).toBeCloseTo(1, 10);
  });
  it("is symmetric and decays with |t|", () => {
    expect(ricker(0.01, 25)).toBeCloseTo(ricker(-0.01, 25), 10);
    expect(Math.abs(ricker(0.08, 25))).toBeLessThan(0.05);
  });
});

describe("traveltimes", () => {
  it("zero-offset matches the analytic formula", () => {
    expect(traveltimeZeroOffset(300, 1000, 650, 2500)).toBeCloseTo((2 / 2500) * Math.hypot(700, 650), 10);
  });
  it("DSR reduces to zero-offset at zero offset", () => {
    const a = doubleSquareRoot(700, 700, 1000, 650, 2500);
    const b = traveltimeZeroOffset(700, 1000, 650, 2500);
    expect(a).toBeCloseTo(b, 10);
  });
  it("two-layer reduces to homogeneous when v1 == v2", () => {
    const a = traveltimeTwoLayer(200, 1200, 900, 500, 2000, 2000);
    const b = traveltimeZeroOffset(200, 1200, 900, 2000);
    expect(a).toBeCloseTo(b, 8);
  });
  it("two-layer honours Snell's law (equal ray parameter)", () => {
    const ray = twoLayerRay(1200, 900, 200, 500, 1800, 3200);
    const { interfaceX: xi } = ray;
    const p1 = (xi - 200) / Math.hypot(xi - 200, 500) / 1800;
    const p2 = (1200 - xi) / Math.hypot(1200 - xi, 400) / 3200;
    expect(p1).toBeCloseTo(p2, 6);
    // Faster deep layer must shorten the time vs staying in v1.
    expect(ray.time).toBeLessThan(Math.hypot(1000, 900) / 1800);
  });
});

describe("kirchhoff migration of a single diffractor", () => {
  it("focuses at the true velocity better than off-velocity", () => {
    const spec = { nTraces: 81, dxTrace: 25, x0Trace: 0, nTime: 256, dt: 0.004, velocity: 2500, peakFrequencyHz: 25 };
    const gather = buildZeroOffsetGather([{ x: 1000, z: 650, amplitude: 1 }], spec);
    const deriv = derivativeGather(gather, 81, 256, 0.004);
    const grid: ImageGrid = { nx: 160, nz: 120, x0: 0, dx: 2000 / 159, z0: 0, dz: 1200 / 119 };
    const peakNear = (img: Float32Array) => {
      let best = 0;
      for (let iz = 0; iz < grid.nz; iz++) {
        for (let ix = 0; ix < grid.nx; ix++) {
          const x = ix * grid.dx;
          const z = iz * grid.dz;
          if (Math.abs(x - 1000) < 150 && Math.abs(z - 650) < 150) {
            best = Math.max(best, Math.abs(img[iz * grid.nx + ix]));
          }
        }
      }
      return best;
    };
    const focused = migrateZeroOffset(deriv, 81, 256, 0.004, 0, 25, grid, { velocity: 2500, apertureMaxDeg: 70 });
    const wrong = migrateZeroOffset(deriv, 81, 256, 0.004, 0, 25, grid, { velocity: 1900, apertureMaxDeg: 70 });
    expect(peakNear(focused)).toBeGreaterThan(1.5 * peakNear(wrong));
  });
});

describe("nmo correction", () => {
  it("flattens a flat-reflector CMP event at the true velocity", () => {
    const offsets = Float32Array.from({ length: 13 }, (_, i) => i * 150);
    const cmp = buildCmpGather(1000, 700, offsets, { nTime: 256, dt: 0.004, velocity: 2500, peakFrequencyHz: 25 });
    const corrected = nmoCorrectCmp(cmp, offsets, 256, 0.004, 2500);
    const peakTime = (g: Float32Array, tr: number) => {
      let bi = 0;
      let bv = -Infinity;
      for (let it = 0; it < 256; it++) {
        const v = Math.abs(g[tr * 256 + it]);
        if (v > bv) {
          bv = v;
          bi = it;
        }
      }
      return bi * 0.004;
    };
    const tNear = peakTime(corrected, 1);
    const tFar = peakTime(corrected, 12);
    expect(Math.abs(tFar - tNear)).toBeLessThan(0.012);
    // Uncorrected far trace must be later than near trace (moveout).
    expect(peakTime(cmp, 12)).toBeGreaterThan(peakTime(cmp, 1) + 0.05);
  });
});
