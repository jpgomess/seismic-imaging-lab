import { CalloutBox } from "../../../components/ui/CalloutBox";
import { ChapterHeading, LabContainer, Prose } from "../../../components/layout/ModulePage";
import { DissectedEquation } from "../../../components/math/DissectedEquation";
import { Term } from "../../../components/ui/Tooltip";
import { TraveltimeTable } from "../labs/TraveltimeTable";

export function Ch6_Traveltimes() {
  return (
    <>
      <ChapterHeading
        index="6"
        title="Traveltime Computation — The Engine of Kirchhoff"
        goal="The summation is cheap. Knowing where to sample is the whole game."
      />
      <Prose>
        <p>
          Everything so far assumed a <strong>homogeneous velocity</strong>, where traveltimes are closed-form
          square roots. The Earth is not homogeneous: velocities vary with depth and laterally, rays{" "}
          <strong>bend at interfaces</strong> by Snell's law, and the traveltime from an image point to the surface
          stops being a neat hyperbola.
        </p>
        <p>
          For pre-stack geometry the homogeneous formula generalises to <strong>Double Square Root (
          <Term id="dsr">DSR</Term>)</strong> — one leg for the source, one for the receiver:
        </p>
      </Prose>
      <div className="mx-auto my-4 w-full max-w-[780px]">
        <DissectedEquation
          defaultActive="rs"
          terms={[
            {
              id: "rs",
              name: "Source leg τs",
              tex: String.raw`\frac{1}{v}\sqrt{(x_s-x_0)^2+z_0^2}`,
              color: "#60a5fa",
              role: "Surface source down to the image point. In real models this leg is read from a traveltime table built by ray tracing or an eikonal solver.",
            },
            {
              id: "rr",
              name: "Receiver leg τr",
              tex: String.raw`\frac{1}{v}\sqrt{(x_r-x_0)^2+z_0^2}`,
              color: "#fb7185",
              role: "Image point back up to the receiver. Zero offset (xs = xr) makes the legs equal — the 2/v of Chapter 3.",
            },
          ]}
          build={(f) => `t(x_s,x_r,x_0,z_0) = ${f[0]} + ${f[1]}`}
        />
      </div>

      <LabContainer title="Lab 4 — Traveltime tables in a two-layer Earth (Snell's law)">
        <TraveltimeTable />
      </LabContainer>

      <div className="mx-auto w-full max-w-[780px]">
        <Prose>
          <p>
            Click around the velocity model: rays bend at the interface, the traveltime curve deforms away from the
            homogeneous hyperbola, and the <strong>traveltime table</strong> — traveltime for every (surface position ×
            image point) pair — is precisely the object a production migration pre-computes and then sums along.
            Migration quality is traveltime accuracy quality.
          </p>
        </Prose>
        <CalloutBox>
          In production <Term id="kpsdm">KPSDM</Term>, traveltime tables are pre-computed for the entire velocity model
          with eikonal solvers (fast marching) or ray tracing — <strong>terabytes for large 3D surveys</strong>. That
          is why <Term id="vmb">velocity model building</Term> is so critical: the table can only be as good as the
          velocity model it was traced through.
        </CalloutBox>
      </div>
    </>
  );
}
