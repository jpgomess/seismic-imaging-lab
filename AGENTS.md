# AGENTS.md — SeisLab conventions

Interactive explorable explanations for seismic processing/imaging.
Interface and prose in **English**; code, file names, comments and commits
in **English**. 100% client-side: no backend, no server state, no external
data or charting libraries — all visuals are custom Canvas/SVG.

## Architecture (strict physics/UI separation)

- `src/physics/` — **pure TypeScript, zero React/DOM imports**, every function
  JSDoc'd with its geophysical meaning:
  - `wavelets.ts` — Ricker wavelet, `d/dt` phase filter.
  - `traveltime.ts` — zero-offset, DSR, one-way, two-layer Snell ray tracing.
  - `synthetics.ts` — forward modelling: zero-offset gathers, pre-stack
    (midpoint×offset) datasets, single CMP gathers; reflectors as Huygens
    scatterer crowds (`reflectorSegment`).
  - `kirchhoff.ts` — zero-offset and pre-stack summation kernels, aperture
    cone, obliquity weights, dip/frequency anti-alias taper.
  - `nmo.ts` — NMO correction + CMP stack. `colormaps.ts` — LUTs (diverging
    red-positive/blue-negative, grayscale, sequential). `utils.ts` — sampling,
    robust clip, transposes.
  - `physics.test.ts` — Vitest suite (Ricker peak, analytic traveltimes,
    two-layer Snell parameter equality, migration focus, NMO flattening).
    **New physics functions need tests.**
- `src/components/ui/` — `ScientificSlider`, `Toggle`, `Segmented`/`Badge`/`Card`,
  `Tooltip` (glossary), `CalloutBox` (“In Practice…”), `ExpandableSection`,
  `ViewSource` (per-lab physics-code modal).
- `src/components/seismic/` — `SeismicPanel` (HiDPI LUT canvas + axes +
  plot overlays) and `DepthPanel` (SVG subsurface model in world metres with
  pointer callbacks for click/drag labs).
- `src/components/layout/` — project-flow `Sidebar` (only live modules are
  links; the rest are disabled “Soon”), `ModulePage` (780px narrative column,
  full-width `LabContainer`, `ProgressTracker` chapter rail).
- `src/components/math/` — `KaTeX` wrapper, `DissectedEquation`
  (colour-coded terms + interactive legend).
- `src/hooks/useAnimationFrame.ts`, `src/data/glossary.ts` (15 terms).
- `src/modules/<name>/chapters/` + `labs/` — one folder per module.

Routing: `HashRouter`; `/` redirects to the first live module.

## Module writing pattern — 8-chapter narrative (Kirchhoff reference)

Intuition before math; every concept interactive where possible; progressive
disclosure via `ExpandableSection`; every theoretical block followed by an
amber **“In Practice…”** callout; labs inline at the moment the concept
appears, full-width via `LabContainer`. Glossary terms use `<Term id=…/>`
(dotted underline + definition popup + chapter link). Every lab carries a
`ViewSource` with didactic comments. Language: clear and practitioner-direct,
never textbook-academic.

## Performance rules

- Precompute gathers/filters in `useMemo`; keep grids ≲ 200×140 and trace
  counts modest so sums stay well under ~100 ms on the main thread (no Web
  Workers in the MVP — revisit if a lab exceeds budget).
- Panels redraw via offscreen LUT images; animate with
  `useAnimationFrame`/`requestAnimationFrame`.
- SI units in physics (m, s, m/s, Hz); UI converts to ms/m where labelled.
  Depth/time axes increase downwards.

## Adding a new module

1. `src/modules/<name>/` with `chapters/` + `labs/` (or a page if single-flow).
2. Pure math → `src/physics/` (+ Vitest coverage). Physics never imports UI.
3. Glossary terms → `src/data/glossary.ts`; route in `src/App.tsx`; flip the
   sidebar item from “Soon” to a live `NavLink` in `Sidebar.tsx`.
4. Verify: `npm test && npm run typecheck && npm run build` — zero errors.
