import { Badge } from "../../components/ui/Controls";
import { Kicker, ProgressTracker } from "../../components/layout/ModulePage";
import { Ch1_WhatIsMigration } from "./chapters/Ch1_WhatIsMigration";
import { Ch2_ExplodingReflector } from "./chapters/Ch2_ExplodingReflector";
import { Ch3_KirchhoffSummation } from "./chapters/Ch3_KirchhoffSummation";
import { Ch4_CollapsingDiffraction } from "./chapters/Ch4_CollapsingDiffraction";
import { Ch5_ApertureAntiAliasing } from "./chapters/Ch5_ApertureAntiAliasing";
import { Ch6_Traveltimes } from "./chapters/Ch6_Traveltimes";
import { Ch7_PreStackVsPostStack } from "./chapters/Ch7_PreStackVsPostStack";
import { Ch8_WhatsNext } from "./chapters/Ch8_WhatsNext";

const CHAPTERS = [
  { id: "ch1", label: "What migration does" },
  { id: "ch2", label: "Exploding reflector" },
  { id: "ch3", label: "Kirchhoff summation" },
  { id: "ch4", label: "Velocity diagnostic" },
  { id: "ch5", label: "Aperture & aliasing" },
  { id: "ch6", label: "Traveltimes" },
  { id: "ch7", label: "Pre- vs post-stack" },
  { id: "ch8", label: "What's next" },
];

export function KirchhoffPage() {
  return (
    <article className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8">
      <header className="mx-auto w-full max-w-[780px] pt-10">
        <Kicker>Module 01 · Imaging</Kicker>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Kirchhoff Migration
        </h1>
        <p className="mt-3 font-serif text-lg italic leading-relaxed text-slate-400">
          Eight chapters from “reflectors are in the wrong place” to pre-stack depth migration — every concept earned
          by breaking it yourself, live in your browser.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone="live">Live synthetic · zero-offset → pre-stack</Badge>
          <Badge>v = 2500 m/s</Badge>
          <Badge>Ricker 25 Hz</Badge>
          <Badge>15 glossary terms · hover the dotted words</Badge>
        </div>
      </header>

      <ProgressTracker chapters={CHAPTERS} />

      <section id="ch1" className="scroll-mt-16">
        <Ch1_WhatIsMigration />
      </section>
      <section id="ch2" className="scroll-mt-16">
        <Ch2_ExplodingReflector />
      </section>
      <section id="ch3" className="scroll-mt-16">
        <Ch3_KirchhoffSummation />
      </section>
      <section id="ch4" className="scroll-mt-16">
        <Ch4_CollapsingDiffraction />
      </section>
      <section id="ch5" className="scroll-mt-16">
        <Ch5_ApertureAntiAliasing />
      </section>
      <section id="ch6" className="scroll-mt-16">
        <Ch6_Traveltimes />
      </section>
      <section id="ch7" className="scroll-mt-16">
        <Ch7_PreStackVsPostStack />
      </section>
      <section id="ch8" className="scroll-mt-16">
        <Ch8_WhatsNext />
      </section>
    </article>
  );
}
