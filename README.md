# SeisLab — Seismic Imaging Lab

Interactive, explorable explanations of seismic processing and imaging
(in the spirit of Distill.pub and Seeing Theory). Concepts are taught by
breaking real summations, wavelets and traveltimes in the browser — never
with pre-rendered pictures.

100% client-side. No backend, no dataset upload: all physics is pure
TypeScript on `Float32Array` buffers, rendered with HTML5 Canvas / SVG.

## Stack

- **Vite + React + TypeScript** (strict mode)
- **Tailwind CSS v4** — dark editorial scientific design system
- **KaTeX** — colour-coded dissected equations
- **lucide-react**, **react-router-dom** (`HashRouter`, static-host friendly)
- **Vitest** — physics unit tests

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # physics unit tests (vitest)
npm run build      # type-check + production build -> dist/
```

## Modules

The sidebar follows a real imaging project flow. **Kirchhoff Migration
(KDM)** is live; Deblend, Denoise, Designature, Deghost, Wavefield
Separation, Demultiple, Water Column Inversion, RTM, LSRTM and FWI are
shown as “Soon”.

### Kirchhoff Migration — 8 chapters, 5 labs

1. **What migration does** — before/after with a live *Migrate!* collapse animation.
2. **Exploding reflector & Huygens** — click-to-place scatterers, expanding wavefronts assembling the seismogram.
3. **The Kirchhoff summation** — isochron spreading trace-by-trace, dissected summation equation, expandable derivation (Schneider 1978, Bleistein 1984).
4. **Collapsing diffraction** — place up to 5 diffractors; velocity slider (0.5×–2×) + sweep animation through under/focused/over-smile regimes.
5. **Aperture & anti-aliasing** — aperture cone on flat + steep dips, Δx-driven operator aliasing, max-imageable-dip readout.
6. **Traveltimes** — two-layer Snell ray tracing, traveltime curve deformation, traveltime-table colormap, DSR equation.
7. **Pre-stack vs post-stack** — CMP gather, NMO correction/flattening, stacking, and post-stack vs pre-stack (DSR) images.
8. **From Kirchhoff to what's next** — KDM×RTM×FWI comparison table, adjoint/LS migration, references.

Every lab has a **View source** button showing its core physics, and 15
glossary terms (Migration, Isochron, CIG, DSR, PSF, …) are available as
hover tooltips throughout the text.

## Repository layout

```
src/
  physics/         pure TS (no React): wavelets, traveltime (ZO/DSR/two-layer),
                   synthetics, kirchhoff (ZO + pre-stack kernels), nmo,
                   colormaps, utils + physics.test.ts
  components/
    ui/            ScientificSlider, Toggle, Tooltip(glossary), CalloutBox,
                   ExpandableSection, ViewSource, controls
    seismic/       SeismicPanel (HiDPI variable-density), DepthPanel (SVG model)
    layout/        Sidebar, ModulePage (narrative column, LabContainer, ProgressTracker)
    math/          KaTeX, DissectedEquation
  hooks/           useAnimationFrame
  data/            glossary.ts
  modules/kirchhoff-migration/
    chapters/      Ch1…Ch8 narrative chapters
    labs/          the 5 interactive labs
```

See `AGENTS.md` for conventions and how to add a module.

## License

MIT — see `LICENSE`.
