import type { Icon } from "@phosphor-icons/react";

import {
  BriefcaseIcon,
  ChartLineUpIcon,
  GaugeIcon,
  GearIcon,
  IdentificationCardIcon,
  ListChecksIcon,
  ListMagnifyingGlassIcon,
  MagicWandIcon,
  PuzzlePieceIcon,
  UserCheckIcon,
} from "@phosphor-icons/react";

export interface MenuItem {
  label: string;
  href: string;
  icon: Icon;
}

export interface MenuGroup {
  groupLabel?: string;
  items: MenuItem[];
}

export const mainMenuItems: MenuGroup[] = [
  {
    items: [{ label: "Overview", href: "/", icon: GaugeIcon }],
  },
  {
    groupLabel: "OKU population",
    items: [
      {
        label: "OKU Profiles",
        href: "/profiles",
        icon: IdentificationCardIcon,
      },
      {
        label: "Employment Statistics",
        href: "/employment",
        icon: BriefcaseIcon,
      },
      {
        label: "OKU Job Placements",
        href: "/placements",
        icon: UserCheckIcon,
      },
    ],
  },
  {
    groupLabel: "Labour market",
    items: [
      {
        label: "Labour Market Insights",
        href: "/labour-market",
        icon: ChartLineUpIcon,
      },
      { label: "Job Postings", href: "/jobs", icon: ListChecksIcon },
    ],
  },
  {
    groupLabel: "Matching",
    items: [
      {
        label: "Job Recommendations",
        href: "/recommendations",
        icon: MagicWandIcon,
      },
      {
        label: "Keyword Matching (Baseline)",
        href: "/keyword-matching",
        icon: ListMagnifyingGlassIcon,
      },
      {
        label: "Skill-Gap Analytics",
        href: "/skill-gap",
        icon: PuzzlePieceIcon,
      },
      // create-resource:anchor (keep this line — generated resources are inserted above)
    ],
  },
];

export const bottomMenuItems: MenuItem[] = [
  { label: "Settings", href: "/settings", icon: GearIcon },
];
