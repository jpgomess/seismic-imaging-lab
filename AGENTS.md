# AGENTS.md — SeisLab conventions

Interactive explorable explanations for seismic processing/imaging.
Interface and prose in **English**; code, file names, comments and commits
in **English**. 100% client-side: no backend, no server state.

## Architecture (strict physics/UI separation)

- `src/physics/` — **pure TypeScript, zero React/DOM imports.** Wavelets
  (`wavelet.ts`), traveltime geometry (`geometry.ts`: Double Square Root,
  incidence angle, `dtau/dxs`), synthetics (`synthetics.ts`: zero-offset
  gathers from point diffractors / reflector segments), Kirchhoff summation
  (`kirchhoff.ts`: aperture + anti-alias weighting, robust clip), seismic
  colourmaps (`colormap.ts`: diverging blue–white–red and grayscale LUTs).
  All buffers are `Float32Array`; the Kirchhoff inner loop allocates nothing.
- `src/components/ui/` — reusable controls: scientific `Slider` (label +
  numeric readout + unit + hint), `Toggle`, `Segmented`, `Badge`, `Card`.
- `src/components/seismic/` — `SeismicPanel`: renders a row-major
  `Float32Array` through an offscreen LUT canvas, scales it to the plot area
  at `devicePixelRatio`, draws axis ticks/labels (distance/time/depth), and
  forwards plot-normalised pointer callbacks (`onPlotPointerDown/Move/Up`)
  for click/drag labs. `PLOT_MARGIN` is exported for overlay positioning.
- `src/components/layout/` — `Sidebar` (real project-flow navigation:
  pre-processing group + imaging/inversion group; only implemented modules
  are links, everything else is a disabled **“Soon”** item) and
  `Narrative.tsx` primitives (`Kicker`, `SectionHeading`, `Prose`, `Callout`,
  `InTheMeeting`).
- `src/components/math/KaTex.tsx` — memoised KaTeX wrapper.
- `src/modules/<name>/` — one folder per teaching module: page + labs.
  `shared.ts` holds that module's synthetic-experiment constants.

Routing: `HashRouter` (static-host friendly). `/` redirects to the first
live module; unknown routes redirect likewise.

## Module writing pattern — interleaved narrative

Do **not** force a fixed 4-block template. Every module is a continuous
narrative (Distill.pub / Ciechanowski style) that intercalates short text
with interactions **at the point where the concept appears**, but must
include, in the order that best serves the topic:

1. **The real problem it solves** — open with the practical symptom in the
   data/image (e.g. “a seismogram is not a photograph”).
2. **How it works** — build intuition stepwise: micro-interactions and real
   visualisations first, dissected KaTeX equations (colour-coded terms with
   an interactive legend) when the reader has seen the phenomenon, then
   “break-the-method” labs that expose the artefacts (wrong velocity,
   aperture clipping, operator aliasing…).
3. **In the Meeting** — close with industry practice: jargon, trade-offs
   (cost vs. resolution), failure modes, and the classic QCs.

Combinable components only where sensible: dissected equation, before/after
or domain-swap comparisons, step-through visualisations, break-it labs.

## Performance rules

- Precompute gathers/filters in `useMemo`; recompute migration images on
  parameter change only. Keep image grids ≲ 200×140 and trace counts modest
  so a sum stays < ~50 ms.
- Panels redraw via offscreen LUT images; never draw per-pixel on the main
  canvas. Normalise with `robustClip` rather than per-frame min/max scans.
- Prefer native range inputs (already smooth); debounce only if a lab
  visibly lags.

## Adding a new module

1. Create `src/modules/<name>/<Name>Page.tsx` (+ lab components, + `shared.ts`).
2. Pure math goes to `src/physics/` (new file or extension); labs import it —
   physics never imports UI.
3. Wire the route in `src/App.tsx` and flip the sidebar item in
   `src/components/layout/Sidebar.tsx` from disabled “Soon” to a `NavLink`
   (`route`, `active` → “Live” badge).
4. Follow the interleaved narrative: problem → intuition/lab → equation →
   break-it lab(s) → **In the Meeting**.
5. Verify: `npm run typecheck && npm run build` must pass with zero errors.

## Units & conventions

SI throughout physics: metres, seconds, m/s, Hz. Display converts to
ms/m where the UI says so. Depth/time axes increase downwards (row 0 at top).
