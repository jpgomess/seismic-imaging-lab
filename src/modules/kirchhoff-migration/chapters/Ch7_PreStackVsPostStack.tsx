import { CalloutBox } from "../../../components/ui/CalloutBox";
import { ChapterHeading, LabContainer, Prose } from "../../../components/layout/ModulePage";
import { KaTeX } from "../../../components/math/KaTeX";
import { Term } from "../../../components/ui/Tooltip";
import { OffsetGatherStacking } from "../labs/OffsetGatherStacking";

export function Ch7_PreStackVsPostStack() {
  return (
    <>
      <ChapterHeading
        index="7"
        title="Pre-Stack vs. Post-Stack: Why Offsets Matter"
        goal="Everything so far was zero-offset. Real data has offsets — and they carry information."
      />
      <Prose>
        <p>
          In every lab so far, source and receiver sat at the same surface position. Real surveys spread them apart,
          and each offset illuminates the subsurface differently. For a flat reflector, reflection time grows with
          offset — <strong>normal moveout</strong> — following:
        </p>
      </Prose>
      <div className="mx-auto w-full max-w-[780px]">
        <KaTeX tex={String.raw`t^2(\mathrm{offset}) = t_0^2 + \frac{\mathrm{offset}^2}{v^2}`} display />
        <Prose>
          <p>
            <Term id="nmo">NMO</Term> correction removes that growth: resample each offset trace from its hyperbolic
            time to zero-offset time <em>t₀</em>. With the right velocity the event goes <strong>flat</strong>; with
            the wrong one it keeps curving — the same velocity diagnostic as Chapter 4, wearing pre-stack clothes.
          </p>
        </Prose>
      </div>

      <LabContainer title="Lab 5 — CMP gathers, NMO, stacking, and the two migration orders">
        <OffsetGatherStacking />
      </LabContainer>

      <div className="mx-auto w-full max-w-[780px]">
        <Prose>
          <p>
            The two panels at the bottom are the whole chapter. <strong>Post-stack</strong> migration first NMO-corrects
            and stacks offsets into one zero-offset trace (destroying offset information, including any NMO-velocity
            error), then migrates. <strong>Pre-stack</strong> migration migrates <em>each offset trace</em> by its DSR
            traveltime and stacks the images — preserving amplitude-vs-offset behaviour and handling lateral velocity
            variation honestly.
          </p>
          <p>
            After pre-stack migration we can also form <strong>Common Image Gathers (<Term id="cig">CIGs</Term>)</strong>:
            the migrated image sorted by offset at each subsurface point. Flat events in a CIG mean the velocity is
            right; curved (residual-moveout) events mean it is wrong — Chapter 4's diagnostic, now per image point.
          </p>
        </Prose>
        <CalloutBox>
          <Term id="kpsdm">KPSDM</Term> is the workhorse of the imaging industry: preferred over post-stack because it
          honours lateral velocity variations and complex structure. The same runs double for{" "}
          <Term id="vmb">velocity model building</Term> — migrate, analyse CIG flatness, update the model, repeat.
        </CalloutBox>
      </div>
    </>
  );
}
