import { CheckCircle2 } from "lucide-react";
import { CalloutBox } from "../../../components/ui/CalloutBox";
import { ChapterHeading, LabContainer, Prose } from "../../../components/layout/ModulePage";
import { Term } from "../../../components/ui/Tooltip";
import { BeforeAfterMigration } from "../labs/BeforeAfterMigration";

export function Ch1_WhatIsMigration() {
  return (
    <>
      <ChapterHeading
        index="1"
        title="What Does Migration Actually Do?"
        goal="Build the intuition before any mathematics: migration puts reflectors where they belong."
      />
      <Prose>
        <p>
          When we record seismic data, reflectors appear in the <strong>wrong place</strong>. Dipping reflectors are
          displaced down-dip, and every fault tip, salt edge and discontinuity paints a{" "}
          <Term id="diffraction">diffraction hyperbola</Term> across the section.{" "}
          <strong>Migration puts them where they belong.</strong>
        </p>
        <p>
          Three things happen, and they will be the backbone of this whole module: migration{" "}
          <strong>(a)</strong> collapses diffractions back to points, <strong>(b)</strong> moves dipping reflectors to
          their true positions, and <strong>(c)</strong> focuses scattered energy into sharp geological boundaries.
        </p>
      </Prose>

      <LabContainer title="Before vs. after migration — generated live from a synthetic earth">
        <BeforeAfterMigration />
      </LabContainer>

      <div className="mx-auto w-full max-w-[780px]">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ["Collapse", "Hyperbolas shrink back to the points that made them."],
            ["Reposition", "Dipping events slide up-dip to their true depth position."],
            ["Focus", "Smeared energy concentrates into sharp reflector boundaries."],
          ].map(([t, b]) => (
            <div key={t} className="rounded-xl bg-slate-800/50 px-4 py-3.5 ring-1 ring-slate-700/60">
              <p className="flex items-center gap-2 text-sm font-semibold text-white">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" /> {t}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-400">{b}</p>
            </div>
          ))}
        </div>
        <CalloutBox>
          In a real project, the unmigrated section can carry <strong>thousands of diffraction patterns</strong> from
          faults, salt edges and discontinuities. Migration is what transforms that noisy mess into an interpretable
          geological image. Production datasets migrate <strong>millions of traces</strong> — the physics is identical
          to what you just saw, scaled up enormously.
        </CalloutBox>
      </div>
    </>
  );
}
