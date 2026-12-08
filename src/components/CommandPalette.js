"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, CornerDownLeft, FileText, Layers, Search } from "lucide-react";
import topicData from "@/data/topic-list.json";
import universities from "@/data/universities.json";
import { useLang } from "./LangProvider";
import { NAV, NAV_FOOT, NAV_TOP } from "./nav-items";
import { slug } from "@/lib/slug";

export default function CommandPalette({ open, onClose }) {
  const { t } = useLang();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);

  const index = useMemo(() => {
    const pages = [...NAV_TOP, ...NAV.flatMap((g) => g.items), ...NAV_FOOT].map((i) => ({ kind: "page", label: t(i.key), href: i.href, icon: i.icon }));
    const subjects = topicData.subjects.map((s) => ({ kind: "subject", label: s.name, sub: s.code, href: `/topics/${s.id}`, icon: Layers }));
    const topics = topicData.subjects.flatMap((s) => s.topics.map((tp) => ({ kind: "topic", label: tp.t, sub: s.name, extra: tp.a.join(" "), href: `/topics/${s.id}#${slug(tp.t)}`, icon: FileText })));
    const unis = universities.filter((u) => u.hasCSE).map((u) => ({ kind: "university", label: u.name, sub: `${u.acronym || ""} · ${u.city || ""}`, href: `/universities?q=${encodeURIComponent(u.acronym || u.name)}`, icon: Building2 }));
    return [...pages, ...subjects, ...topics, ...unis];
  }, [t]);

  const results = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return index.filter((i) => i.kind === "page" || i.kind === "subject").slice(0, 14);
    return index.filter((i) => `${i.label} ${i.sub || ""} ${i.extra || ""}`.toLowerCase().includes(n)).slice(0, 30);
  }, [q, index]);

  useEffect(() => {
    if (open) { setQ(""); setSel(0); setTimeout(() => inputRef.current?.focus(), 30); }
  }, [open]);
  useEffect(() => setSel(0), [q]);

  if (!open) return null;
  const go = (r) => { onClose(); router.push(r.href); };
  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    if (e.key === "Enter" && results[sel]) go(results[sel]);
    if (e.key === "Escape") onClose();
  };
  const kindLabel = { page: "Page", subject: "Subject", topic: "Topic", university: "University" };

  return (
    <div className="fixed inset-0 z-[1400] flex items-start justify-center p-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label={t("search")}>
      <div className="absolute inset-0 bg-navy-950/45 backdrop-blur-sm" onClick={onClose} />
      <div className="glass glossy animate-scale relative w-full max-w-xl overflow-hidden rounded-3xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4">
          <Search size={19} className="text-slate-500" aria-hidden />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder={t("quickSearch")}
            aria-label={t("quickSearch")}
            className="h-14 flex-1 bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-500"
          />
          <kbd className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500 ring-1 ring-slate-200">Esc</kbd>
        </div>
        <ul className="max-h-[55vh] overflow-y-auto p-2" role="listbox">
          {results.map((r, i) => {
            const Icon = r.icon;
            return (
              <li key={r.kind + r.href + r.label} role="option" aria-selected={i === sel}>
                <button
                  onMouseEnter={() => setSel(i)}
                  onClick={() => go(r)}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${i === sel ? "bg-navy-50 text-navy-900" : "text-slate-700"}`}
                >
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${i === sel ? "accent-gradient text-white" : "bg-slate-100 text-slate-500"}`}><Icon size={16} aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{r.label}</span>
                    {r.sub && <span className="block truncate text-xs text-slate-500">{r.sub}</span>}
                  </span>
                  <span className="text-[11px] uppercase tracking-wide text-slate-500">{kindLabel[r.kind]}</span>
                  {i === sel && <CornerDownLeft size={14} className="text-slate-500" aria-hidden />}
                </button>
              </li>
            );
          })}
          {!results.length && <li className="px-3 py-8 text-center text-sm text-slate-500">{t("noResults")}</li>}
        </ul>
      </div>
    </div>
  );
}
