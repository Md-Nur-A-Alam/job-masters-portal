"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "./LangProvider";
import { useToday, fmt } from "@/lib/dates";

const links = [
  ["/", "dashboard"],
  ["/universities", "universities"],
  ["/map", "map"],
  ["/jobs", "jobs"],
  ["/masters", "masters"],
  ["/prep", "prep"],
  ["/topics", "topics"],
  ["/fit", "fit"],
  ["/guide", "guide"],
];

export default function Nav() {
  const path = usePathname();
  const { t, lang, setLang } = useLang();
  const today = useToday();
  return (
    <header className="sticky top-0 z-[1000] bg-gradient-to-r from-indigo-800 to-violet-700 text-white shadow">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight">{t("appName")}</Link>
        <nav className="flex flex-wrap gap-1 text-sm">
          {links.map(([href, key]) => {
            const active = href === "/" ? path === "/" : path?.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`rounded-lg px-3 py-1.5 transition ${active ? "bg-white/20 font-semibold" : "hover:bg-white/10"}`}
              >
                {t(key)}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          {today && <span className="hidden opacity-80 md:inline">{t("today")}: {fmt(today, lang)}</span>}
          <div className="flex overflow-hidden rounded-lg ring-1 ring-white/40">
            {["en", "bn"].map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-2.5 py-1 ${lang === l ? "bg-white text-indigo-800 font-semibold" : "hover:bg-white/10"}`}
              >
                {l === "en" ? "EN" : "বাংলা"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
