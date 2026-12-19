import { useMemo, useState } from "react";
import { Crosshair, Layers3, Shell } from "lucide-react";
import { KaTex } from "../../components/math/KaTex";
import { Callout, InTheMeeting, Kicker, Prose, SectionHeading } from "../../components/layout/Narrative";
import { Badge, Card } from "../../components/ui/Controls";
import { buildZeroOffsetGather, transposeGather } from "../../physics/synthetics";
import { HyperbolaGeneration } from "./HyperbolaGeneration";
import { ApertureLab } from "./ApertureLab";
import { IsochronLab } from "./IsochronLab";
import { DOMAIN } from "./shared";
import { VelocityLab } from "./VelocityLab";

/* ---------------- Dissected equation ---------------- */

interface EqTerm {
  id: string;
  name: string;
  tex: string;
  color: string;
  role: string;
}

const EQ_TERMS: EqTerm[] = [
  {
    id: "image",
    name: "Migrated image",
    tex: String.raw`I(\mathbf{x})`,
    color: "#fbbf24",
    role: "The value we are solving for: reflectivity at one subsurface image point x = (x, z). Every pixel of the depth section is one evaluation of this sum.",
  },
  {
    id: "weights",
    name: "Amplitude weights",
    tex: String.raw`W(\mathbf{x},\mathbf{x}_s,\mathbf{x}_r)`,
    color: "#38bdf8",
    role: "Physics-based bookkeeping: geometrical spreading, obliquity (cosine of incidence), acquisition footprint and aperture taper. It decides how loud each trace should speak.",
  },
  {
    id: "filter",
    name: "Phase / derivative filter",
    tex: String.raw`\mathcal{F}`,
    color: "#f472b6",
    role: "The Kirchhoff integral carries a 90° phase rotation; in practice F is a time derivative d/dt (sometimes a fractional derivative or a stabilised filter). Skip it and every reflector wears a false shadow.",
  },
  {
    id: "data",
    name: "Data at DSR time",
    tex: String.raw`d\big(\mathbf{x}_s,\mathbf{x}_r,\,\tau_s(\mathbf{x})+\tau_r(\mathbf{x})\big)`,
    color: "#4ade80",
    role: "The recorded trace, sampled exactly at the two-way traveltime from image point to source and back to receiver. Kirchhoff is literally: walk each trace along its isochron and add what you find.",
  },
  {
    id: "aperture",
    name: "Aperture limit",
    tex: String.raw`\textstyle\sum_{\theta\,\le\,\theta_{\max}}`,
    color: "#c084fc",
    role: "Only source–receiver pairs inside the aperture cone contribute. Too narrow: steep dips are cut. Too wide, too coarsely sampled: operator-aliasing noise pours in.",
  },
];

function DissectedEquation() {
  const [active, setActive] = useState<string>("data");
  const tex = EQ_TERMS.map((t) => {
    const dim = active !== t.id;
    const open = String.raw`\textcolor{${dim ? "#5b6b82" : t.color}}{`;
    if (t.id === "image") return `${open}${t.tex}}`;
    if (t.id === "weights") return `${open}${t.tex}}`;
    if (t.id === "filter") return `${open}${t.tex}}`;
    if (t.id === "data") return `${open}${t.tex}}`;
    return `${open}${t.tex}}`;
  });
  const equation = `${tex[0]} = ${tex[4]}\\; ${tex[1]}\\,${tex[2]}\\Big\\{${tex[3]}\\Big\\}`;

  return (
    <Card>
      <KaTex tex={equation} display />
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {EQ_TERMS.map((t) => {
          const isActive = active === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActive(t.id)}
              className={`rounded-xl px-3.5 py-3 text-left ring-1 transition-colors ${
                isActive ? "bg-slate-800 ring-slate-500" : "bg-slate-900/60 ring-slate-700/50 hover:bg-slate-800/60"
              }`}
            >
              <span className="flex items-center gap-2 text-sm font-semibold" style={{ color: isActive ? t.color : "#cbd5e1" }}>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.color }} />
                {t.name}
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-slate-400">{isActive ? t.role : "Click to inspect this term."}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-5 border-t border-slate-700/50 pt-4">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Double Square Root traveltime (homogeneous medium)</p>
        <KaTex
          tex={String.raw`\tau_s(\mathbf{x}) + \tau_r(\mathbf{x}) \;=\; \frac{\sqrt{(x-x_s)^2+z^2}}{v} \;+\; \frac{\sqrt{(x-x_r)^2+z^2}}{v}`}
          display
        />
        <p className="text-sm leading-relaxed text-slate-400">
          Two straight rays and one velocity — honest physics for a flat earth, fiction for salt. Industrial KPSDM
          therefore replaces this closed form with <strong className="text-slate-200">traveltime tables</strong> built by ray tracing
          through the velocity model, or by solving the <strong className="text-slate-200">eikonal equation</strong> for first arrivals.
          Everything else in the sum stays the same.
        </p>
      </div>
    </Card>
  );
}

/* ---------------- Page ---------------- */

export function KirchhoffMigrationPage() {
  const openingGather = useMemo(() => {
    const g = buildZeroOffsetGather([{ x: 1000, z: 650, amplitude: 1 }], {
      nTraces: 81,
      dxTrace: 25,
      x0Trace: 0,
      nTime: DOMAIN.nTime,
      dt: DOMAIN.dt,
      velocity: DOMAIN.vTrue,
      peakFrequencyHz: DOMAIN.peakFrequencyHz,
    });
    return transposeGather(g, 81, DOMAIN.nTime);
  }, []);

  return (
    <article className="mx-auto w-full max-w-6xl px-5 pb-24 pt-8 sm:px-8">
      <Kicker>Module 01 · Imaging</Kicker>
      <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
        Kirchhoff Migration
      </h1>
      <p className="mt-3 max-w-[68ch] font-serif text-lg italic leading-relaxed text-slate-400">
        Collapsing hyperbolas back into geology — one weighted sum along isochrones at a time.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Badge tone="active">Live synthetic · zero-offset</Badge>
        <Badge tone="neutral">v = 2500 m/s</Badge>
        <Badge tone="neutral">Ricker 25 Hz</Badge>
        <Badge tone="neutral">All sums computed in your browser</Badge>
      </div>

      {/* The problem */}
      <SectionHeading
        index="01 — The problem"
        title="A seismogram is not a photograph"
        intro={
          <p>
            Look at the gather below. It was generated by a <strong>single point</strong> buried at 650 m — and it does
            not look like a point at all. It looks like a hyperbola smeared across the whole section.
          </p>
        }
      />
      <Card>
        <HyperbolaGeneration data={openingGather} />
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          One diffractor, one hyperbola. The apex sits over the point; the arms are energy that left the point, travelled
          sideways, and came back late. A flat reflector stamps a similar, flatter signature on every trace. <strong className="text-slate-200">Migration is the undo button</strong> —
          it moves that energy back to where it truly belongs.
        </p>
      </Card>

      <div className="mt-6">
        <Prose>
          <p>
            <strong>Huygens' idea (1678, still earning its keep):</strong> treat every reflector as a crowd of secondary
            sources. Each point on the interface re-radiates the incoming wavefield in all directions, so the recorded
            section is the interference pattern of countless diffractions. Migration simply runs that crowd backwards.
          </p>
        </Prose>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-slate-900/70 p-5 ring-1 ring-slate-700/50">
            <div className="flex items-center gap-2 font-semibold text-slate-100">
              <Shell className="h-4.5 w-4.5 text-amber-300" /> Gather / summation view
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              <em>“Given an image point, which traces could have recorded energy from it, and at what time?”</em> Answer by
              summing each trace at its Double-Square-Root traveltime. This is the algorithm.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-900/70 p-5 ring-1 ring-slate-700/50">
            <div className="flex items-center gap-2 font-semibold text-slate-100">
              <Layers3 className="h-4.5 w-4.5 text-amber-300" /> Spread / isochron view
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              <em>“Take one event time on one trace and spread it back over every image point that could have produced
              it.”</em> Those points form an ellipse (a semicircle at zero offset): an <strong>isochron</strong>. Stack many
              traces and the true reflector emerges where arcs agree.
            </p>
          </div>
        </div>
      </div>

      {/* Isochron lab */}
      <SectionHeading
        index="02 — How it works"
        title="Building a reflector out of semicircles"
        intro={
          <p>
            Our synthetic earth is a dipping reflector modelled, Huygens-style, as a row of point scatterers. Slide the
            trace count and watch the <strong>migration swing</strong> of a single trace resolve into a reflector.
          </p>
        }
      />
      <IsochronLab />

      {/* Equation */}
      <SectionHeading
        index="03 — The mathematics"
        title="The Kirchhoff sum, dissected"
        intro={<p>You have already watched this sum happen. Now meet each of its terms.</p>}
      />
      <DissectedEquation />

      {/* Velocity lab */}
      <SectionHeading
        index="04 — Break it: velocity"
        title="Collapsing the diffraction"
        intro={
          <p>
            The summation curve is only as good as its traveltime — and the traveltime is only as good as{" "}
            <KaTex tex={String.raw`v_{\mathrm{mig}}`} />. Click the depth panel to add diffractors, drag the rings, and
            hunt for the velocity that focuses them.
          </p>
        }
      />
      <VelocityLab />

      {/* Aperture lab */}
      <SectionHeading
        index="05 — Break it: sampling"
        title="Aperture and operator aliasing"
        intro={
          <p>
            Two knobs every Kirchhoff operator carries into production:{" "}
            <strong>how far sideways to listen</strong> (aperture) and <strong>how finely the traces are sampled</strong>{" "}
            (Δx). One cuts geology, the other manufactures noise.
          </p>
        }
      />
      <ApertureLab />

      {/* In the meeting */}
      <InTheMeeting>
        <p>
          <strong>Kirchhoff vs. RTM, in one breath.</strong> Kirchhoff is cheap, target-oriented, handles irregular
          geometry gracefully and natively produces offset/angle gathers — ideal for velocity-model building by
          tomography and for AVO. RTM wins where the wavefield gets complicated: steep salt, multipathing, and
          overturned energy, because it propagates the full two-way wavefield instead of assuming one arrival per
          image point.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              title: "Traveltime-table QC",
              body: "Plot DSR/ray-traced times against picked events and first breaks. A systematic misfit here becomes a defocused image there — check before you migrate, not after.",
            },
            {
              title: "Aperture test",
              body: "Migrate a small test volume at several aperture angles. Steep dips appearing/disappearing and edge artefacts tell you the right cone — wider is not automatically better.",
            },
            {
              title: "Anti-aliasing filter",
              body: "Check the operator's slope vs. trace spacing and frequency content. If the inline/crossline spacing can't support the dip and bandwidth, apply the AA taper and watch coherent noise collapse (Lab 05).",
            },
          ].map((qc) => (
            <div key={qc.title} className="rounded-xl bg-slate-800/60 px-4 py-3.5 ring-1 ring-slate-700/60">
              <p className="flex items-center gap-2 text-sm font-semibold text-amber-100">
                <Crosshair className="h-4 w-4 text-amber-300" /> {qc.title}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{qc.body}</p>
            </div>
          ))}
        </div>
        <p>
          Rule of thumb for the room: <strong>If the velocity model is smooth and the geology is honest, Kirchhoff is
          fast, sharp and auditable. If the wavefield multipaths — sub-salt being the classic case — you are paying for
          wave-equation imaging, or you are imaging fiction.</strong>
        </p>
        <Callout title="Try this next">
          In Lab 04, break the image on purpose: set v<sub>mig</sub> 20% low, then 20% high, then add a diffractor right
          next to a deep one. In Lab 05, push Δx to 125 m with a 75° aperture and only then switch the anti-aliasing
          filter on — that before/after is the whole QC conversation in one toggle.
        </Callout>
      </InTheMeeting>
    </article>
  );
}
