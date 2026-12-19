import { CalloutBox } from "../../../components/ui/CalloutBox";
import { ChapterHeading, LabContainer, Prose } from "../../../components/layout/ModulePage";
import { KaTeX } from "../../../components/math/KaTeX";
import { Term } from "../../../components/ui/Tooltip";
import { ApertureAntiAliasing } from "../labs/ApertureAntiAliasing";

export function Ch5_ApertureAntiAliasing() {
  return (
    <>
      <ChapterHeading
        index="5"
        title="Aperture, Anti-Aliasing, and the Migration Operator"
        goal="The two knobs every Kirchhoff job carries into production — and the dip they allow."
      />
      <Prose>
        <p>
          <strong>Migration <Term id="aperture">aperture</Term></strong> is the maximum angle (equivalently, horizontal
          distance) over which traces are summed for each image point: the cone of traces allowed to vote for that
          pixel. A reflector dipping at angle <em>θ</em> reflects specularly into receivers offset by roughly{" "}
          <em>z·tan θ</em> — if your cone is narrower than that, the dip never gets recorded and migration paints{" "}
          <strong>nothing</strong> there.
        </p>
        <p>
          Widen the cone and a second limit bites: coarse trace spacing <em>Δx</em> cannot sample steep isochrons.
          High frequencies fold back as <strong>operator aliasing</strong> — the cross-hatched noise you saw in
          Chapter 3's sum failing to cancel. Sampling theory caps the imageable dip at:
        </p>
      </Prose>
      <div className="mx-auto w-full max-w-[780px]">
        <KaTeX tex={String.raw`\theta_{\max} = \arctan\!\left(\frac{v}{2\, f_{\max}\, \Delta x}\right)`} display />
      </div>

      <LabContainer title="Lab 3 — Aperture & anti-aliasing: cut the dip, then alias it">
        <ApertureAntiAliasing />
      </LabContainer>

      <div className="mx-auto w-full max-w-[780px]">
        <Prose>
          <p>
            The <Term id="antialiasing">anti-aliasing</Term> filter is the honest compromise: attenuate exactly those
            contributions (steep slope × high frequency) that the acquisition cannot sample, accepting a little dip
            amplitude loss in exchange for a clean stack. Imaging is full of such trades —{" "}
            <Term id="fold">fold</Term>, bandwidth, dip and cost pulling against each other.
          </p>
        </Prose>
        <CalloutBox>
          Aperture is one of the most consequential parameters in a migration job. <strong>Too narrow → steep dips
          vanish</strong> (salt flanks, fault planes). <strong>Too wide → the job crawls</strong> and noise enters. A
          common rule of thumb: aperture at least as wide as the deepest target depth if you need dips up to 45°.
          Anti-aliasing filters are essentially always on in production — and aperture tests are a standard QC.
        </CalloutBox>
      </div>
    </>
  );
}
