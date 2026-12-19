import {
  ArrowDownUp,
  AudioLines,
  AudioWaveform,
  Crosshair,
  Droplets,
  Ghost,
  Globe,
  Layers,
  Orbit,
  Repeat2,
  Signature,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { Badge } from "../ui/Controls";

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  route?: string;
  live?: boolean;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Pre-processing · Conditioning",
    items: [
      { id: "deblend", label: "Deblend", icon: AudioWaveform },
      { id: "denoise", label: "Denoise", icon: AudioLines },
      { id: "designature", label: "Designature", icon: Signature },
      { id: "deghost", label: "Deghost", icon: Ghost },
      { id: "wavefield-separation", label: "Wavefield Separation (Up/Down)", icon: ArrowDownUp },
      { id: "demultiple", label: "Demultiple", icon: Layers },
      { id: "water-column-inversion", label: "Water Column Inversion", icon: Droplets },
    ],
  },
  {
    title: "Imaging & Inversion",
    items: [
      { id: "kirchhoff", label: "Kirchhoff Migration (KDM)", icon: Crosshair, route: "/kirchhoff", live: true },
      { id: "rtm", label: "RTM", icon: Repeat2 },
      { id: "lsrtm", label: "LSRTM", icon: Orbit },
      { id: "fwi", label: "FWI", icon: Globe },
    ],
  },
];

export function Sidebar() {
  return (
    <aside className="flex shrink-0 flex-row gap-2 overflow-x-auto border-b border-slate-800 bg-[#0b1120] px-3 py-3 md:sticky md:top-0 md:h-screen md:w-72 md:flex-col md:overflow-x-hidden md:overflow-y-auto md:border-b-0 md:border-r md:px-4 md:py-5">
      <div className="flex items-center gap-2.5 pr-2 md:pr-0">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500 text-white">
          <Waves className="h-5 w-5" strokeWidth={2.2} />
        </span>
        <span className="leading-tight">
          <span className="block font-serif text-lg font-semibold tracking-tight text-white">SeisLab</span>
          <span className="hidden text-[10px] uppercase tracking-[0.18em] text-slate-500 md:block">Imaging, explorable</span>
        </span>
      </div>

      {NAV_GROUPS.map((group) => (
        <nav key={group.title} className="flex items-center gap-1 md:mt-4 md:flex-col md:items-stretch" aria-label={group.title}>
          <h2 className="hidden px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 md:block">{group.title}</h2>
          {group.items.map((item) => {
            const Icon = item.icon;
            if (item.route) {
              return (
                <NavLink
                  key={item.id}
                  to={item.route}
                  className={({ isActive }) =>
                    `flex shrink-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors md:shrink ${
                      isActive ? "bg-blue-500/15 text-blue-100 ring-1 ring-inset ring-blue-400/40" : "text-slate-300 hover:bg-slate-800/70"
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">{item.label}</span>
                  {item.live ? <Badge tone="live">Live</Badge> : null}
                </NavLink>
              );
            }
            return (
              <div
                key={item.id}
                aria-disabled="true"
                title="Coming soon"
                className="flex shrink-0 cursor-not-allowed items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-slate-500 md:shrink"
              >
                <Icon className="h-4 w-4 shrink-0 opacity-60" />
                <span className="whitespace-nowrap">{item.label}</span>
                <Badge>Soon</Badge>
              </div>
            );
          })}
        </nav>
      ))}

      <p className="hidden px-2 pb-2 pt-4 text-xs leading-relaxed text-slate-500 md:mt-auto md:block">
        Every module runs 100% in your browser: real sums, real wavelets, real artefacts — nothing pre-rendered.
      </p>
    </aside>
  );
}
