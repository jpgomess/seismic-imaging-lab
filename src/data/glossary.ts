export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  chapter: string; // anchor id of the chapter that explains it in depth
  accent: string; // hex used for the mini visual dot
}

/** Glossary behind the dotted-underline Term tooltips (spec §7). */
export const GLOSSARY: Record<string, GlossaryTerm> = {
  migration: {
    id: "migration",
    term: "Migration",
    definition: "Moving seismic events from their recorded (time) positions to their true subsurface positions.",
    chapter: "ch1",
    accent: "#3b82f6",
  },
  diffraction: {
    id: "diffraction",
    term: "Diffraction",
    definition: "Scattered energy from a point discontinuity — faults, tips, salt edges. It appears as a hyperbola in unmigrated data.",
    chapter: "ch4",
    accent: "#f59e0b",
  },
  isochron: {
    id: "isochron",
    term: "Isochron",
    definition: "Curve of equal traveltime in the depth domain — the path along which migration spreads one trace's energy.",
    chapter: "ch3",
    accent: "#22d3ee",
  },
  aperture: {
    id: "aperture",
    term: "Aperture",
    definition: "Maximum angle (or distance) over which traces are summed for each image point during migration.",
    chapter: "ch5",
    accent: "#a78bfa",
  },
  antialiasing: {
    id: "antialiasing",
    term: "Anti-aliasing",
    definition: "Filter that prevents operator-aliasing artefacts caused by insufficient spatial sampling of steep isochrons.",
    chapter: "ch5",
    accent: "#f472b6",
  },
  swing: {
    id: "swing",
    term: "Smear / Swing",
    definition: "Informal name for the energy one trace spreads along its isochron — a migration swing — before other traces cancel it.",
    chapter: "ch3",
    accent: "#94a3b8",
  },
  smile: {
    id: "smile",
    term: "Smile",
    definition: "Artefact of over-migration: collapsed energy overshoots and curves upward like a smile instead of a point.",
    chapter: "ch4",
    accent: "#f43f5e",
  },
  cig: {
    id: "cig",
    term: "CIG",
    definition: "Common Image Gather — migrated traces at many offsets for the same image point. Flat events mean the velocity is right.",
    chapter: "ch7",
    accent: "#34d399",
  },
  nmo: {
    id: "nmo",
    term: "NMO",
    definition: "Normal Moveout — the way reflection time grows with source–receiver offset; correcting it flattens the event.",
    chapter: "ch7",
    accent: "#fbbf24",
  },
  dsr: {
    id: "dsr",
    term: "DSR",
    definition: "Double Square Root — the pre-stack traveltime equation: one square root for the source leg, one for the receiver leg.",
    chapter: "ch6",
    accent: "#38bdf8",
  },
  vmb: {
    id: "vmb",
    term: "VMB",
    definition: "Velocity Model Building — the iterative migrate → QC → update loop that produces the velocity model used for imaging.",
    chapter: "ch8",
    accent: "#fb923c",
  },
  kpsdm: {
    id: "kpsdm",
    term: "KPSDM",
    definition: "Kirchhoff Pre-Stack Depth Migration — the industry-standard Kirchhoff method, migrating every offset before stacking images.",
    chapter: "ch7",
    accent: "#818cf8",
  },
  obliquity: {
    id: "obliquity",
    term: "Obliquity",
    definition: "Angle-dependent weight in the migration operator — essentially the cosine of the incidence angle.",
    chapter: "ch3",
    accent: "#e879f9",
  },
  fold: {
    id: "fold",
    term: "Fold",
    definition: "How many traces contribute to a single image point. Low fold means weak, noisy imaging at that point.",
    chapter: "ch5",
    accent: "#94a3b8",
  },
  psf: {
    id: "psf",
    term: "PSF",
    definition: "Point Spread Function — the image of a single point diffractor; it characterises the resolution of a migration.",
    chapter: "ch8",
    accent: "#facc15",
  },
};
