"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUp, BookOpenText, ChevronDown, ChevronsLeft, GraduationCap, Menu, Moon, PanelLeft, Search, Sun, X } from "lucide-react";
import { useLang } from "./LangProvider";
import { useTheme } from "./ThemeProvider";
import { NAV, NAV_FOOT, isActive } from "./nav-items";
import Brand from "./Brand";
import CommandPalette from "./CommandPalette";
import { fmt, useToday } from "@/lib/dates";

function NavList({ collapsed, onNavigate }) {
  const path = usePathname();
  const { t } = useLang();
  const [closed, setClosed] = useState({});
  return (
    <nav aria-label="Main" className="space-y-1.5">
      {NAV.map(({ group, items }) => {
        const shut = !collapsed && closed[group];
        let last = null;
        return (
          <section key={group}>
            <button type="button" onClick={() => setClosed((c) => ({ ...c, [group]: !c[group] }))} aria-expanded={!shut}
              className={`flex w-full cursor-pointer items-center gap-1 rounded-md px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 transition-opacity hover:text-navy-800 ${collapsed ? "pointer-events-none opacity-0" : "opacity-100"}`}>
              <span className="flex-1 text-left">{t(group)}</span>
              <ChevronDown size={13} className={`transition ${shut ? "-rotate-90" : ""}`} aria-hidden />
            </button>
            {!shut && (
              <ul className="space-y-0.5">
                {items.map(({ href, key, icon: Icon, sub }) => {
                  const active = isActive(path, href);
                  const head = sub && sub !== last; last = sub;
                  return (
                    <li key={href}>
                      {head && !collapsed && <div className="px-3 pb-0.5 pt-1.5 text-[10px] font-semibold text-slate-400">{t(sub)}</div>}
                      <Link
                        href={href}
                        onClick={onNavigate}
                        title={collapsed ? t(key) : undefined}
                        aria-current={active ? "page" : undefined}
                        className={`group relative flex min-h-9 items-center gap-2.5 rounded-lg px-3 text-[13px] font-medium transition-colors duration-150 ${
                          active
                            ? "brand-gradient text-white shadow-sm"
                            : "text-slate-700 hover:bg-surface/70 hover:text-navy-800 dark:hover:bg-white/5 dark:hover:text-white"
                        }`}
                      >
                        {active && <span className="absolute inset-y-1.5 -left-1 w-1 rounded-full accent-gradient" aria-hidden />}
                        <Icon size={17} className={`shrink-0 ${active ? "text-orange-300" : ""}`} aria-hidden />
                        <span className={`truncate transition-all duration-200 ${collapsed ? "w-0 opacity-0" : "opacity-100"}`}>{t(key)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </nav>
  );
}

function FootNav({ collapsed, onNavigate }) {
  const path = usePathname();
  const { t } = useLang();
  return (
    <ul className="mt-2 space-y-0.5 border-t border-slate-200/60 pt-2">
      {NAV_FOOT.map(({ href, key, icon: Icon }) => {
        const active = isActive(path, href);
        return (
          <li key={href}>
            <Link href={href} onClick={onNavigate} title={collapsed ? t(key) : undefined} aria-current={active ? "page" : undefined}
              className={`flex min-h-9 items-center gap-2.5 rounded-lg px-3 text-[13px] font-medium transition-colors ${active ? "brand-gradient text-white shadow-sm" : "text-slate-700 hover:bg-surface/70 hover:text-navy-800 dark:hover:bg-white/5 dark:hover:text-white"}`}>
              <Icon size={17} className="shrink-0" aria-hidden />
              <span className={`truncate ${collapsed ? "w-0 opacity-0" : ""}`}>{t(key)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function IconButton({ label, onClick, children, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`grid h-10 w-10 cursor-pointer place-items-center rounded-xl text-slate-700 transition hover:bg-surface/70 hover:text-navy-800 active:scale-95 dark:hover:bg-white/10 dark:hover:text-white ${className}`}
    >
      {children}
    </button>
  );
}

export default function AppShell({ children }) {
  const { t, lang, setLang } = useLang();
  const { theme, setTheme } = useTheme();
  const today = useToday();
  const path = usePathname();
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [palette, setPalette] = useState(false);
  const [scroll, setScroll] = useState(0);
  const toggleCollapse = () => {
    setCollapsed((c) => { localStorage.setItem("sidebar", c ? "open" : "collapsed"); return !c; });
  };
  const wide = path.startsWith("/bank/qbank");

  useEffect(() => setCollapsed(localStorage.getItem("sidebar") === "collapsed"), []);
  useEffect(() => setDrawer(false), [path]);
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b" && innerWidth >= 1024) { e.preventDefault(); toggleCollapse(); }
      if (e.key === "Escape") setDrawer(false);
    };
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      setScroll(h > 0 ? scrollY / h : 0);
    };
    addEventListener("keydown", onKey);
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("keydown", onKey); removeEventListener("scroll", onScroll); };
  }, []);
  useEffect(() => { document.body.style.overflow = drawer ? "hidden" : ""; }, [drawer]);


  return (
    <div className={`min-h-screen transition-[padding] duration-300 ${collapsed ? "lg:pl-[88px]" : "lg:pl-[272px]"}`}>
      {/* Scroll progress */}
      <div className="fixed inset-x-0 top-0 z-[1300] h-0.5 print:hidden" aria-hidden>
        <div className="h-full origin-left accent-gradient transition-transform duration-75" style={{ transform: `scaleX(${scroll})` }} />
      </div>

      {/* Desktop sidebar */}
      <aside
        data-panel="nav"
        className={`glass glossy fixed inset-y-3 left-3 z-[1100] hidden flex-col rounded-3xl p-3 transition-[width] duration-300 ease-out lg:flex print:hidden ${collapsed ? "w-[72px]" : "w-[256px]"}`}
      >
        <Link href="/" className="mb-6 px-1 pt-1" aria-label="CSE Pathway home"><Brand compact={collapsed} tagline={t("tagline")} /></Link>
        <div className="-mx-1 flex-1 overflow-y-auto overflow-x-hidden px-1"><NavList collapsed={collapsed} /></div>
        <FootNav collapsed={collapsed} />
        <button
          onClick={toggleCollapse}
          className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm text-slate-500 transition hover:bg-surface/70 hover:text-navy-800 dark:hover:bg-white/5 dark:hover:text-white"
          aria-label={t("collapse")}
        >
          <ChevronsLeft size={19} className={`shrink-0 transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`} aria-hidden />
          <span className={`transition-opacity ${collapsed ? "opacity-0" : ""}`}>{t("collapse")}</span>
        </button>
      </aside>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-[1200] lg:hidden ${drawer ? "" : "pointer-events-none"}`} aria-hidden={!drawer}>
        <div onClick={() => setDrawer(false)} className={`absolute inset-0 bg-navy-950/40 backdrop-blur-sm transition-opacity duration-300 ${drawer ? "opacity-100" : "opacity-0"}`} />
        <aside
          role="dialog"
          data-panel="nav"
          aria-modal="true"
          aria-label={t("menu")}
          className={`glass glossy absolute inset-y-2 left-2 flex w-[290px] max-w-[85vw] flex-col rounded-3xl p-4 transition-transform ${drawer ? "translate-x-0 duration-300 ease-out" : "-translate-x-[110%] duration-200 ease-in"}`}
        >
          <div className="mb-6 flex items-center justify-between">
            <Brand tagline={t("tagline")} />
            <IconButton label={t("closeMenu")} onClick={() => setDrawer(false)}><X size={20} /></IconButton>
          </div>
          <div className="flex-1 overflow-y-auto"><NavList onNavigate={() => setDrawer(false)} /></div>
          <FootNav onNavigate={() => setDrawer(false)} />
        </aside>
      </div>

      {/* Top bar */}
      <header className="sticky top-0 z-[1000] px-3 pt-3 print:hidden">
        <div className={`glass glossy mx-auto flex h-16 items-center gap-2 rounded-2xl px-3 ${wide ? "max-w-[1900px]" : "max-w-7xl"}`}>
          <IconButton label={t("menu")} onClick={() => setDrawer(true)} className="lg:hidden"><Menu size={20} /></IconButton>
          <IconButton label={collapsed ? "Open sidebar (Ctrl+B)" : "Collapse sidebar (Ctrl+B)"} onClick={toggleCollapse} className="max-lg:hidden"><PanelLeft size={20} /></IconButton>
          <Link href="/" className="lg:hidden" aria-label="CSE Pathway home"><Brand compact /></Link>
          <button
            onClick={() => setPalette(true)}
            className="ml-1 flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-xl bg-slate-100/80 px-3 text-sm text-slate-500 ring-1 ring-slate-200 transition hover:ring-orange-300 sm:max-w-md"
          >
            <Search size={17} aria-hidden />
            <span className="truncate">{t("quickSearch")}</span>
            <kbd className="ml-auto hidden rounded-md bg-surface px-1.5 py-0.5 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-200 sm:inline">Ctrl K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-1.5">
            {today && <span className="hidden whitespace-nowrap pr-2 text-xs text-slate-500 xl:inline">{t("today")}: {fmt(today, lang)}</span>}
            <div role="group" aria-label="Language" className="flex rounded-xl bg-slate-100/80 p-1 ring-1 ring-slate-200">
              {["en", "bn"].map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`h-8 cursor-pointer rounded-lg px-2.5 text-xs font-semibold transition-all duration-200 ${lang === l ? "brand-gradient text-white shadow" : "text-slate-600 hover:text-navy-800 dark:hover:text-white"}`}
                >
                  {l === "en" ? "EN" : "বাং"}
                </button>
              ))}
            </div>
            <div role="group" aria-label={t("theme")} className="flex rounded-xl bg-slate-100/80 p-1 ring-1 ring-slate-200">
              {[["scholar", BookOpenText, t("themeScholar")], ["campus", GraduationCap, t("themeCampus")], ["light", Sun, t("themeLight")], ["dark", Moon, t("themeDark")]].map(([id, Icon, label]) => (
                <button key={id} onClick={() => setTheme(id)} aria-pressed={theme === id} aria-label={label} title={label}
                  className={`grid h-8 w-8 cursor-pointer place-items-center rounded-lg transition-all duration-200 ${theme === id ? "brand-gradient text-white shadow" : "text-slate-500 hover:text-navy-800 dark:hover:text-white"}`}>
                  <Icon size={16} aria-hidden />
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main key={path} className={`animate-page mx-auto w-full px-4 py-6 sm:px-6 ${wide ? "max-w-[1900px] !py-3" : "max-w-7xl"}`}>{children}</main>

      <footer className="mx-auto max-w-7xl px-4 pb-8 pt-2 sm:px-6 print:hidden">
        <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4 text-xs text-slate-500">
          <Brand tagline={t("tagline")} />
          <p className="max-w-xl">{t("footerNote")}</p>
        </div>
      </footer>

      <button
        onClick={() => scrollTo({ top: 0 })}
        aria-label={t("backToTop")}
        className={`accent-gradient fixed bottom-5 right-5 z-[1000] grid h-12 w-12 cursor-pointer place-items-center rounded-2xl text-white shadow-lg shadow-orange-600/30 transition-all duration-300 hover:-translate-y-0.5 print:hidden ${scroll > 0.08 ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}
      >
        <ArrowUp size={20} />
      </button>

      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </div>
  );
}
