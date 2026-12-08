import { Landmark, Archive, BookOpenCheck, BookOpenText, Briefcase, ClipboardCheck, Building2, GraduationCap, LayoutDashboard, LifeBuoy, ListChecks, MapPinned, Settings2, Sparkles, Target } from "lucide-react";

// Navigation grouped by what the user is trying to do.
export const NAV = [
  { group: "grpOverview", items: [{ href: "/", key: "dashboard", icon: LayoutDashboard }] },
  {
    group: "grpCareer",
    items: [
      { href: "/jobs", key: "jobs", icon: Briefcase },
      { href: "/universities", key: "universities", icon: Building2 },
      { href: "/map", key: "map", icon: MapPinned },
      { href: "/fit", key: "fit", icon: Target },
    ],
  },
  { group: "grpStudy", items: [{ href: "/masters", key: "masters", icon: GraduationCap }] },
  {
    group: "grpPrep",
    items: [
      { href: "/topics", key: "topics", icon: ListChecks },
      { href: "/prep", key: "prep", icon: BookOpenCheck },
      { href: "/learn", key: "learn", icon: BookOpenText },
      { href: "/exam", key: "exam", icon: ClipboardCheck },
      { href: "/archive", key: "archive", icon: Archive },
      { href: "/bank", key: "bank", icon: Landmark },
    ],
  },
  {
    group: "grpTools",
    items: [
      { href: "/assistant", key: "assistant", icon: Sparkles },
      { href: "/settings", key: "settings", icon: Settings2 },
    ],
  },
  { group: "grpHelp", items: [{ href: "/guide", key: "guide", icon: LifeBuoy }] },
];

export const isActive = (path, href) => (href === "/" ? path === "/" : path?.startsWith(href));
