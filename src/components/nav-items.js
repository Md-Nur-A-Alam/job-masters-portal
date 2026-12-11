import { CalendarCheck, FileText, Globe, Library, Presentation, Landmark, Archive, BookOpenCheck, BookOpenText, Briefcase, ClipboardCheck, Building2, GraduationCap, LayoutDashboard, LifeBuoy, ListChecks, MapPinned, Settings2, Sparkles, Target, Wand2 } from "lucide-react";

// Navigation grouped by what the user is trying to do.
export const NAV = [
  {
    group: "secLecturer",
    icon: Presentation,
    items: [
      { href: "/jobs", key: "jobs", icon: Briefcase, sub: "subFind" },
      { href: "/universities", key: "universities", icon: Building2, sub: "subFind" },
      { href: "/map", key: "map", icon: MapPinned, sub: "subFind" },
      { href: "/fit", key: "fit", icon: Target, sub: "subFind" },
      { href: "/planner", key: "planner", icon: CalendarCheck, sub: "subPrepare" },
      { href: "/topics", key: "topics", icon: ListChecks, sub: "subPrepare" },
      { href: "/prep", key: "prep", icon: BookOpenCheck, sub: "subPrepare" },
      { href: "/learn", key: "learn", icon: BookOpenText, sub: "subPrepare" },
      { href: "/materials", key: "materials", icon: FileText, sub: "subPrepare" },
      { href: "/dynamic", key: "dynamicNotes", icon: Wand2, sub: "subPrepare" },
      { href: "/exam", key: "exam", icon: ClipboardCheck, sub: "subPractice" },
      { href: "/archive", key: "archive", icon: Archive, sub: "subPractice" },
    ],
  },
  {
    group: "secBank",
    icon: Landmark,
    items: [
      { href: "/bank", key: "bank", icon: Library, sub: "subLearn" },
      { href: "/bank/qbank", key: "qbankNav", icon: ListChecks, sub: "subPractice" },
      { href: "/bank/exam", key: "mockNav", icon: ClipboardCheck, sub: "subPractice" },
      { href: "/bank/archive", key: "pastNav", icon: Archive, sub: "subPractice" },
    ],
  },
  { group: "secHigher", icon: GraduationCap, items: [{ href: "/masters", key: "masters", icon: Globe, sub: "subAdmission" }] },
];

// Always-visible home link.
export const NAV_TOP = [{ href: "/", key: "dashboard", icon: LayoutDashboard }];

// Utility links pinned at the bottom of the sidebar.
export const NAV_FOOT = [
  { href: "/assistant", key: "assistant", icon: Sparkles },
  { href: "/settings", key: "settings", icon: Settings2 },
  { href: "/guide", key: "guide", icon: LifeBuoy },
];

const all = [...NAV_TOP, ...NAV_FOOT, ...NAV.flatMap((g) => g.items)].map((i) => i.href);
export const isActive = (path, href) => {
  if (href === "/") return path === "/";
  if (!path?.startsWith(href)) return false;
  return !all.some((h) => h !== href && h.startsWith(href + "/") && path.startsWith(h));
};
