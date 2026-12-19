import { CalloutBox } from "../../../components/ui/CalloutBox";
import { ChapterHeading, LabContainer, Prose } from "../../../components/layout/ModulePage";
import { Term } from "../../../components/ui/Tooltip";
import { CollapsingDiffraction } from "../labs/CollapsingDiffraction";

export function Ch4_CollapsingDiffraction() {
  return (
    <>
      <ChapterHeading
        index="4"
        title="Collapsing Diffractions — The Velocity Diagnostic"
        goal="A point in depth, a hyperbola in time — and one velocity that reconciles them."
      />
      <Prose>
        <p>
          A point <Term id="diffraction">diffractor</Term> in depth produces a <strong>hyperbola</strong> in the
          unmigrated data. Migration should collapse that hyperbola back to a point — but only if the migration
          velocity matches the Earth. Too slow, and the hyperbola only partially closes, leaving tails sagging{" "}
          <em>below</em> the point. Too fast, and the energy overshoots, crossing over into an upward-curving{" "}
          <Term id="smile">smile</Term>.
        </p>
      </Prose>

      <LabContainer title="Lab 2 — Collapsing diffraction: sweep the velocity, watch the focus">
        <CollapsingDiffraction />
      </LabContainer>

      <div className="mx-auto w-full max-w-[780px]">
        <Prose>
          <p>
            This behaviour is not a curiosity — it is a <strong>diagnostic instrument</strong>. Residual hyperbolas
            sagging below their points say <em>velocity too low</em>; smiles say <em>velocity too high</em>. Geophysicists
            read migration panels the way doctors read X-rays: the shape of the misfocus tells you the prescription.
          </p>
        </Prose>
        <CalloutBox>
          This is the basis of <strong>Migration Velocity Analysis (MVA)</strong>. In production we migrate Common
          Image Gathers (<Term id="cig">CIGs</Term>) and check whether events are <strong>flat</strong> — the exact
          equivalent of checking whether diffractions collapsed. If they curve, we update the velocity model and
          re-migrate. That iterate loop — <em>migrate → QC → update velocity → re-migrate</em> — is the heartbeat of
          every imaging project, and the engine of <Term id="vmb">velocity model building</Term>.
        </CalloutBox>
      </div>
    </>
  );
}
