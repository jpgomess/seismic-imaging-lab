# SeisLab — Seismic Imaging Lab

Interactive, explorable explanations of seismic processing and imaging
(in the spirit of Distill.pub and Seeing Theory). Every concept is taught
the way it is actually used in production imaging: by breaking real
summations, wavelets and traveltimes in the browser — never with
pre-rendered pictures.

100% client-side. No backend, no dataset upload: all didactic 1D/2D
physics runs in TypeScript on HTML5 Canvas.

## Stack

- **Vite + React + TypeScript** (strict mode)
- **Tailwind CSS v4** — dark, editorial, scientific design system
- **KaTeX** — fast equation rendering, including colour-coded dissected equations
- **lucide-react** — icons
- **react-router-dom** with `HashRouter` (works on GitHub Pages / Vercel from static hosting)
- **Canvas 2D** with `devicePixelRatio` support and `Float32Array` physics buffers

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build and type check:

```bash
npm run typecheck  # tsc --noEmit
npm run build      # type-check + vite build -> dist/
```

## Modules

The sidebar follows a real seismic imaging project flow.

| Stage | Modules |
|---|---|
| Pre-processing / Conditioning | Deblend, Denoise, Designature, Deghost, Wavefield Separation (Up/Down), Demultiple, Water Column Inversion — *coming soon* |
| Imaging & Inversion | **Kirchhoff Migration (KDM)** — live · RTM, LSRTM, FWI — *coming soon* |

### Module 1 — Kirchhoff Migration (KDM)

An interleaved narrative (intuition → lettered components where the concept
appears → industry QC), with three real-time laboratories:

1. **Isochron spreading** — a dipping reflector built trace-by-trace from
   migration swings (1 → 50 traces), with summed-image / individual-curve views.
2. **Collapsing diffraction** — click/drag point diffractors in depth, migrate
   with real Kirchhoff summation, and sweep `v_mig` through the under-migrated /
   focused / over-migrated ("smile") regimes.
3. **Aperture & operator aliasing** — aperture angle vs. receiver spacing Δx on
   flat + steep-dip reflectors, with a dip/frequency anti-aliasing toggle.

Physics is a zero-offset homogeneous-velocity Kirchhoff sum
(`I(x) = Σ W · F[d(τs+τr)]`, Double Square Root traveltimes, Ricker wavelet,
`d/dt` phase filter, obliquity/aperture weights) — see `src/physics/`.

## Repository layout

```
src/
  physics/        pure TypeScript seismic math (no React): wavelets, DSR
                  traveltimes, synthetics, Kirchhoff summation, colormaps
  components/
    ui/           scientific sliders, toggles, cards, badges
    seismic/      HiDPI Canvas seismic panels (axes, diverging/gray LUTs)
    layout/       sidebar/navigation, narrative primitives
    math/         KaTeX wrapper
  modules/
    kirchhoff-migration/   the teaching module (page + labs)
```

See `AGENTS.md` for architecture, conventions and how to add a module.

## License

MIT — see `LICENSE`.
