import { CalloutBox } from "../../../components/ui/CalloutBox";
import { ExpandableSection } from "../../../components/ui/ExpandableSection";
import { ChapterHeading, LabContainer, Prose } from "../../../components/layout/ModulePage";
import { DissectedEquation } from "../../../components/math/DissectedEquation";
import { Term } from "../../../components/ui/Tooltip";
import { IsochronSpreading } from "../labs/IsochronSpreading";

export function Ch3_KirchhoffSummation() {
  return (
    <>
      <ChapterHeading
        index="3"
        title="The Kirchhoff Summation — Building the Image Trace by Trace"
        goal="One trace spreads along its isochron; a thousand traces interfere into geology."
      />
      <Prose>
        <p>
          For a candidate image point <em>(x₀, z₀)</em> in a medium of velocity <em>v</em>, the two-way traveltime to a
          surface receiver at <em>x</em> traces a curve — the <strong>diffraction curve</strong>, seen from the depth
          side as an <Term id="isochron">isochron</Term>:
        </p>
      </Prose>
      <div className="mx-auto my-4 w-full max-w-[780px]">
        <DissectedEquation
          defaultActive="factor"
          terms={[
            {
              id: "factor",
              name: "Two-way factor 2/v",
              tex: String.raw`\frac{2}{v}`,
              color: "#60a5fa",
              role: "Down and back up at velocity v. The factor 2 is the zero-offset assumption: source and receiver travel the same leg twice.",
            },
            {
              id: "dx",
              name: "Horizontal offset (x − x₀)",
              tex: String.raw`\sqrt{(x-x_0)^2+z_0^2}`,
              color: "#22d3ee",
              role: "How far sideways the receiver sits from the image point. This term is why the curve bends into a hyperbola — geometry, not geology.",
            },
            {
              id: "z0",
              name: "Depth z₀",
              tex: String.raw`z_0`,
              color: "#34d399",
              role: "Depth of the image point. Events from deeper points arrive later and with flatter curvature — depth vs. time in one symbol.",
            },
          ]}
          build={(f) => `${f[0]}\\,${f[1]}`}
        />
      </div>

      <LabContainer title="Lab 1 — Isochron spreading: migration, trace by trace">
        <IsochronSpreading />
      </LabContainer>

      <div className="mx-auto w-full max-w-[780px]">
        <Prose>
          <p>
            Now the formal statement. Each trace contributes its sample along its own traveltime curve, weighted, phase-corrected,
            and summed. That single line <em>is</em> Kirchhoff migration:
          </p>
        </Prose>
        <div className="my-4">
          <DissectedEquation
            defaultActive="tau"
            terms={[
              {
                id: "image",
                name: "Image I(x₀, z₀)",
                tex: String.raw`I(x_0,z_0)`,
                color: "#34d399",
                role: "Reflectivity at one subsurface point (green). Every pixel of the depth image is one evaluation of this sum.",
              },
              {
                id: "sum",
                name: "Sum over traces Σ",
                tex: String.raw`\textstyle\sum_{i=1}^{N}`,
                color: "#60a5fa",
                role: "The interference engine you just played with: contributions add constructively on the true reflector and cancel as noise elsewhere.",
              },
              {
                id: "weights",
                name: "Weights W",
                tex: String.raw`W(x_i,x_0,z_0)`,
                color: "#f59e0b",
                role: "Obliquity (cosine of incidence) plus geometric spreading — how loudly each trace votes for this image point.",
              },
              {
                id: "deriv",
                name: "Derivative ∂/∂t",
                tex: String.raw`\frac{\partial}{\partial t}`,
                color: "#fb7185",
                role: "The Kirchhoff integral rotates phase by 90°; the time derivative undoes it. Skip it and every reflector casts a false shadow.",
              },
              {
                id: "data",
                name: "Data d(xᵢ, t=τ)",
                tex: String.raw`d\big(x_i,t\big)`,
                color: "#f8fafc",
                role: "The recorded trace, sampled exactly at the computed traveltime — the diffraction curve from the first equation.",
              },
              {
                id: "tau",
                name: "τs + τr (DSR)",
                tex: String.raw`\tau_s(x_i,x_0,z_0)+\tau_r(x_i,x_0,z_0)`,
                color: "#22d3ee",
                role: "Source leg plus receiver leg — the Double Square Root traveltime. In heterogeneous media this is read from traveltime tables (Chapter 6).",
              },
            ]}
            build={(f) => `${f[0]} = ${f[1]}\\; ${f[2]}\\, ${f[3]}\\Big\\{ ${f[4]} \\Big\\}_{\\;t\\,=\\,${f[5]}}`}
          />
        </div>

        <ExpandableSection title="Expand Derivation — from integral theorem to summation">
          <p>
            Start from the <strong>Kirchhoff integral representation</strong>: the wavefield at any point can be
            reconstructed as a surface integral over boundary data and its normal derivative (Kirchhoff, 1883;
            formalised for migration by <strong>Schneider, 1978</strong>). Insert the high-frequency asymptotic
            Green's function (ray amplitude × oscillatory phase factor), then evaluate the resulting oscillatory integral by{" "}
            <strong>stationary phase</strong> (<strong>Bleistein, 1984</strong>): only points where the phase is
            stationary survive, collapsing the integral onto the isochron through the image point.
          </p>
          <p>
            What remains is a sum over the acquisition surface of amplitude weights times the data sampled on the
            traveltime curve — with the derivative standing in for the normal-derivative/phase term of the exact
            integral. The stationary-phase step is also the method's Achilles heel: it keeps <em>one</em> arrival per
            image point, which is why multipathing breaks Kirchhoff (Chapter 8).
          </p>
          <p className="text-sm text-slate-400">
            References: Schneider (1978), <em>Geophysics</em> 43; Bleistein (1984), <em>Mathematical Methods for Wave
            Phenomena</em>; Yilmaz (2001), <em>Seismic Data Analysis</em>, SEG.
          </p>
        </ExpandableSection>

        <CalloutBox>
          The summation runs over <strong>millions of traces × billions of image points</strong>. Kirchhoff is
          embarrassingly parallel — each image point's sum is independent — so production jobs distribute the work
          across thousands of CPU cores. The physics in this lab is the same physics, at toy scale.
        </CalloutBox>
      </div>
    </>
  );
}
