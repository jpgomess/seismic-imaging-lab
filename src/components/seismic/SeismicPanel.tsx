import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getColormap, lutIndex, type ColormapName } from "../../physics/colormaps";
import { robustClip } from "../../physics/utils";

/** CSS-pixel plot margins (axes live here). Exported for overlay positioning. */
export const PLOT_MARGIN = { left: 54, right: 12, top: 10, bottom: 30 } as const;

interface SeismicPanelProps {
  /** Row-major data data[iy*nx+ix]; row 0 is the top. */
  data: Float32Array;
  nx: number;
  nz: number;
  colormap?: ColormapName;
  clip?: number;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xLabel: string;
  yLabel: string;
  xTicks?: number;
  yTicks?: number;
  formatX?: (v: number) => string;
  formatY?: (v: number) => string;
  aspect?: number;
  ariaLabel?: string;
  children?: ReactNode;
}

function defaultFormat(v: number): string {
  return Math.abs(v) >= 100 ? String(Math.round(v)) : String(+v.toFixed(1));
}

/**
 * HiDPI variable-density seismic panel: colours a row-major Float32Array
 * through an LUT offscreen canvas, scales it into the plot area and draws
 * scientific axes. Overlays (children) are positioned by labs in plot coords.
 */
export function SeismicPanel({
  data,
  nx,
  nz,
  colormap = "diverging",
  clip,
  xMin,
  xMax,
  yMin,
  yMax,
  xLabel,
  yLabel,
  xTicks = 5,
  yTicks = 5,
  formatX = defaultFormat,
  formatY = defaultFormat,
  aspect = 0.58,
  ariaLabel,
  children,
}: SeismicPanelProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 520, h: 520 * aspect });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      setSize({ w, h: Math.round(w * aspect) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspect]);

  const effectiveClip = useMemo(() => clip ?? robustClip(data), [data, clip]);

  const offscreen = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, nx);
    c.height = Math.max(1, nz);
    const ctx = c.getContext("2d");
    if (!ctx) return c;
    const img = ctx.createImageData(c.width, c.height);
    const lut = getColormap(colormap);
    const px = img.data;
    for (let i = 0; i < nx * nz; i++) {
      // Sequential LUTs are one-sided (0 = min); diverging/gray are symmetric.
      const idx = colormap === "sequential" ? Math.round(Math.max(0, Math.min(1, data[i] / effectiveClip)) * 255) : lutIndex(data[i] / effectiveClip);
      const o = i * 4;
      px[o] = lut.r[idx];
      px[o + 1] = lut.g[idx];
      px[o + 2] = lut.b[idx];
      px[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }, [data, nx, nz, colormap, effectiveClip]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const { w, h } = size;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#0b1120";
    ctx.fillRect(0, 0, w, h);
    const { left, right, top, bottom } = PLOT_MARGIN;
    const plotW = w - left - right;
    const plotH = h - top - bottom;
    if (plotW <= 10 || plotH <= 10) return;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(offscreen, left, top, plotW, plotH);
    ctx.strokeStyle = "rgba(148,163,184,0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(left + 0.5, top + 0.5, plotW - 1, plotH - 1);
    ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "#94a3b8";
    ctx.strokeStyle = "rgba(148,163,184,0.16)";
    for (let i = 0; i < xTicks; i++) {
      const f = xTicks === 1 ? 0 : i / (xTicks - 1);
      const x = left + f * plotW;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + plotH);
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillText(formatX(xMin + f * (xMax - xMin)), x, top + plotH + 14);
    }
    for (let i = 0; i < yTicks; i++) {
      const f = yTicks === 1 ? 0 : i / (yTicks - 1);
      const y = top + f * plotH;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + plotW, y);
      ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(formatY(yMin + f * (yMax - yMin)), left - 6, y + 3);
    }
    ctx.textAlign = "center";
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "11px Inter, system-ui, sans-serif";
    ctx.fillText(xLabel, left + plotW / 2, h - 4);
    ctx.save();
    ctx.translate(11, top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();
  }, [size, offscreen, xMin, xMax, yMin, yMax, xLabel, yLabel, xTicks, yTicks, formatX, formatY]);

  return (
    <div ref={wrapRef} className="relative w-full" style={{ height: size.h }}>
      <canvas ref={canvasRef} role="img" aria-label={ariaLabel} style={{ width: size.w, height: size.h }} />
      {children ? <div className="pointer-events-none absolute inset-0">{children}</div> : null}
    </div>
  );
}
