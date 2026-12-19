import { CalloutBox } from "../../../components/ui/CalloutBox";
import { ChapterHeading, Prose } from "../../../components/layout/ModulePage";
import { KaTeX } from "../../../components/math/KaTeX";
import { Term } from "../../../components/ui/Tooltip";

const ROWS: [string, string, string, string][] = [
  ["Physics", "Ray-based (high-frequency approx.)", "Full wavefield (two-way wave equation)", "Full wavefield + inversion"],
  ["Handles multi-pathing?", "Limited", "Yes", "Yes"],
  ["Amplitude fidelity", "Approximate", "Good", "Excellent"],
  ["Computational cost", "Low–Medium", "High", "Very High"],
  ["Typical use", "Velocity model building, fast imaging", "Final imaging in complex geology", "Velocity model building, high-resolution imaging"],
];

const REFERENCES = [
  "Schneider, W. A. (1978). Integral formulation for migration in two and three dimensions. Geophysics, 43(1).",
  "Bleistein, N. (1984). Mathematical Methods for Wave Phenomena. Academic Press.",
  "Yilmaz, Ö. (2001). Seismic Data Analysis. SEG.",
  "Claerbout, J. F. (1985). Imaging the Earth's Interior. Blackwell Scientific.",
  "Sheriff, R. E. & Geldart, L. P. (1995). Exploration Seismology (2nd ed.). Cambridge University Press.",
];

export function Ch8_WhatsNext() {
  return (
    <>
      <ChapterHeading
        index="8"
        title="From Kirchhoff to What's Next"
        goal="What the ray approximation buys you, what it costs you, and where the other methods come in."
      />
      <div className="mx-auto w-full max-w-[780px]">
        <Prose>
          <p>
            <strong>Kirchhoff migration</strong> sums data along traveltime curves to form an image. Its strengths are
            speed, embarrassingly parallel structure, intuitive physics, natural offset/angle gathers for QC, and
            steep-dip imaging with proper <Term id="aperture">aperture</Term>. Its limits are the ray approximation
            itself: one arrival per image point, struggles with <strong>multi-pathing</strong> in complex velocity
            models (salt, sub-salt), and approximate amplitudes.
          </p>
        </Prose>

        <div className="my-6 overflow-x-auto rounded-2xl ring-1 ring-slate-700/60">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="bg-slate-800/80 text-slate-100">
                <th className="px-4 py-3 font-semibold">Aspect</th>
                <th className="px-4 py-3 font-semibold text-blue-200">Kirchhoff (KDM/KPSDM)</th>
                <th className="px-4 py-3 font-semibold">RTM</th>
                <th className="px-4 py-3 font-semibold">FWI</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([aspect, k, r, f], i) => (
                <tr key={aspect} className={i % 2 === 0 ? "bg-slate-900/70" : "bg-slate-800/40"}>
                  <td className="px-4 py-2.5 font-medium text-slate-200">{aspect}</td>
                  <td className="px-4 py-2.5 text-slate-300">{k}</td>
                  <td className="px-4 py-2.5 text-slate-300">{r}</td>
                  <td className="px-4 py-2.5 text-slate-300">{f}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Prose>
          <p>
            There is a unifying way to see all of this. Forward modelling is a linear operator <em>L</em> mapping
            earth models to data; migration applies its <strong>adjoint</strong> <em>Lᵀ</em>:
          </p>
        </Prose>
        <KaTeX tex={String.raw`m_0 = L^{\mathsf{T}}\, d`} display />
        <Prose>
          <p>
            Least-squares migration goes one step further and deconvolves the imaging blur — the{" "}
            <Term id="psf">Point Spread Function</Term> you met as the focused diffractor in Chapter 4:
          </p>
        </Prose>
        <KaTeX tex={String.raw`m = \big(L^{\mathsf{T}} L\big)^{-1} L^{\mathsf{T}}\, d`} display />
        <Prose>
          <p>
            In the next modules we will implement <strong>RTM</strong>, which propagates the full wave equation
            instead of rays, and <strong>FWI</strong>, which not only images but updates the velocity model itself.
            The intuition built here — traveltime curves, constructive interference, velocity sensitivity — carries
            directly into both.
          </p>
        </Prose>

        <CalloutBox>
          Choosing a method is a project decision, not a purity contest: <strong>Kirchhoff for fast, auditable
          imaging and velocity-model building; RTM when the geology multipaths; FWI when the velocity model itself is
          the product.</strong> The QCs never change — check traveltimes, test aperture, and never trust a parameter
          you have not deliberately broken.
        </CalloutBox>

        <h3 className="mt-10 font-serif text-xl font-semibold text-white">References</h3>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-400">
          {REFERENCES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
        <p className="mt-8 text-center font-serif text-lg italic text-slate-400">
          “Migration is the reverse movie of the exploding reflector — every image point is one honest question asked
          of the data.”
        </p>
      </div>
    </>
  );
}
