import { CalloutBox } from "../../../components/ui/CalloutBox";
import { ChapterHeading, LabContainer, Prose } from "../../../components/layout/ModulePage";
import { KaTeX } from "../../../components/math/KaTeX";
import { Term } from "../../../components/ui/Tooltip";
import { HuygensWavefronts } from "../labs/HuygensWavefronts";

export function Ch2_ExplodingReflector() {
  return (
    <>
      <ChapterHeading
        index="2"
        title="The Exploding Reflector and Huygens' Principle"
        goal="The physical foundation: wavefronts, and migration as the movie played backwards."
      />
      <Prose>
        <p>
          Imagine an <strong>exploding reflector</strong>: every point on a reflector interface simultaneously explodes
          and sends out a circular wavefront. The recorded seismogram is nothing but the superposition of all those
          wavefronts arriving at the surface receivers — Huygens' principle with 17th-century maths and very 21st-century
          consequences.
        </p>
        <p>
          The arrival time of wavefront <em>i</em> at receiver <em>x</em> is simply distance over velocity:
        </p>
      </Prose>
      <div className="mx-auto w-full max-w-[780px]">
        <KaTeX tex={String.raw`t_i(x) = \frac{\sqrt{(x - x_i)^2 + z_i^2}}{v}`} display />
      </div>

      <LabContainer title="Explode the reflector — watch the seismogram assemble itself">
        <HuygensWavefronts />
      </LabContainer>

      <div className="mx-auto w-full max-w-[780px]">
        <Prose>
          <p>
            <strong>Migration is the reverse process.</strong> Take the recorded data and propagate it back down: every
            arrival time spreads energy along the locus of points that could have produced it — an{" "}
            <Term id="isochron">isochron</Term>. Where wavefronts truly originated, the reconstruction agrees with
            itself; everywhere else it cancels.
          </p>
          <p>
            This is exactly what Kirchhoff migration implement mathematically. For each candidate subsurface point it
            asks: <em>“If a reflector existed here, what would I expect to see in the data?”</em> — then it checks
            whether the data agrees.
          </p>
        </Prose>
        <CalloutBox>
          The exploding-reflector picture assumes <strong>zero-offset</strong> data (source and receiver together). Real
          acquisitions have offsets, which is why industry runs pre-stack migration. But the exploding reflector gives
          perfect intuition for the physics — everything later is bookkeeping on top of it.
        </CalloutBox>
      </div>
    </>
  );
}
