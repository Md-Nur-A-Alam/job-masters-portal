import { Landmark, Archive, BookOpenCheck, BookOpenText, Briefcase, ClipboardCheck, Building2, GraduationCap, LayoutDashboard, LifeBuoy, ListChecks, MapPinned, Settings2, Sparkles, Target } from "lucide-react";

// Navigation grouped by what the user is trying to do.
export const NAV = [
  {
    group: "secGeneral",
    items: [
      { href: "/", key: "dashboard", icon: LayoutDashboard, sub: "subHome" },
      { href: "/assistant", key: "assistant", icon: Sparkles, sub: "subTools" },
      { href: "/settings", key: "settings", icon: Settings2, sub: "subTools" },
      { href: "/guide", key: "guide", icon: LifeBuoy, sub: "subHelp" },
    ],
  },
  {
    group: "secLecturer",
    items: [
      { href: "/jobs", key: "jobs", icon: Briefcase, sub: "subFind" },
      { href: "/universities", key: "universities", icon: Building2, sub: "subFind" },
      { href: "/map", key: "map", icon: MapPinned, sub: "subFind" },
      { href: "/fit", key: "fit", icon: Target, sub: "subFind" },
      { href: "/topics", key: "topics", icon: ListChecks, sub: "subPrepare" },
      { href: "/prep", key: "prep", icon: BookOpenCheck, sub: "subPrepare" },
      { href: "/learn", key: "learn", icon: BookOpenText, sub: "subPrepare" },
      { href: "/exam", key: "exam", icon: ClipboardCheck, sub: "subPractice" },
      { href: "/archive", key: "archive", icon: Archive, sub: "subPractice" },
    ],
  },
  {
    group: "secBank",
    items: [
      { href: "/bank", key: "bank", icon: Landmark, sub: "subLearn" },
      { href: "/bank/qbank", key: "qbankNav", icon: ListChecks, sub: "subPractice" },
      { href: "/bank/exam", key: "mockNav", icon: ClipboardCheck, sub: "subPractice" },
      { href: "/bank/archive", key: "pastNav", icon: Archive, sub: "subPractice" },
    ],
  },
  { group: "secHigher", items: [{ href: "/masters", key: "masters", icon: GraduationCap, sub: "subAdmission" }] },
];

const all = NAV.flatMap((g) => g.items.map((i) => i.href));
export const isActive = (path, href) => {
  if (href === "/") return path === "/";
  if (!path?.startsWith(href)) return false;
  return !all.some((h) => h !== href && h.startsWith(href + "/") && path.startsWith(h));
};
