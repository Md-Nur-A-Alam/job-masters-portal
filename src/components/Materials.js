"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Download, ExternalLink, FileText, FolderOpen, Search, Sparkles, X } from "lucide-react";
import data from "@/data/materials.json";
import { Badge, PageHeader, Segmented, inputCls } from "@/components/ui";
import { useLang } from "@/components/LangProvider";
import { dynamicFor } from "@/lib/dynamic-notes";

const mb = (b) => (b / 1048576 >= 1 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export default function Materials() {
  const { lang, pick } = useLang();
  const [folder, setFolder] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const preview = useRef(null);
  const toggle = (f) => {
    const next = open?.url === f.url ? null : f;
    setOpen(next);
    if (next) setTimeout(() => preview.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get("open");
    const hit = k && data.folders.flatMap((g) => g.files.map((f) => ({ ...f, key: `${g.id}/${f.name}` }))).find((f) => f.key === k);
    if (hit) { setOpen(hit); setTimeout(() => preview.current?.scrollIntoView({ block: "start" }), 150); }
  }, []);
  const label = (f) => (lang === "bn" ? f.name.bn : f.name.en);
  const needle = q.trim().toLowerCase();
  const groups = data.folders
    .filter((f) => folder === "all" || f.id === folder)
    .map((f) => ({ ...f, files: f.files.filter((x) => !needle || `${x.title} ${x.name} ${f.name.en} ${f.name.bn}`.toLowerCase().includes(needle)) }))
    .filter((f) => f.files.length);
  const dyn = (g, f) => dynamicFor(`${g.id}/${f.name}`);
  const shown = groups.reduce((a, g) => a + g.files.length, 0);

  return (
    <div className="space-y-6">
      <PageHeader icon={FileText} eyebrow={pick("Library", "লাইব্রেরি")} title={pick("PDF materials", "পিডিএফ ম্যাটেরিয়াল")}
        subtitle={pick("Lecture notes grouped by subject folder. Click a file to preview it here, or open and download it.", "বিষয়ভিত্তিক ফোল্ডারে লেকচার নোট। ফাইলে ক্লিক করলে এখানেই প্রিভিউ দেখা যাবে, চাইলে খুলুন বা ডাউনলোড করুন।")} />

      <div className="glass space-y-3 rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">{pick("Search PDFs", "পিডিএফ খুঁজুন")}</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
            <input className={`${inputCls} w-full pl-9`} placeholder={pick("Search PDFs…", "পিডিএফ খুঁজুন…")} value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <span className="text-sm font-semibold text-slate-600">{shown}/{data.total} {pick("files", "ফাইল")}</span>
        </div>
        <Segmented label="Folder" value={folder} onChange={setFolder}
          options={[["all", `${pick("All", "সব")} (${data.total})`], ...data.folders.map((f) => [f.id, `${label(f)} (${f.files.length})`])]} />
      </div>

      {!groups.length && <p className="glass rounded-2xl p-6 text-center text-sm text-slate-600">{pick("No PDF matches.", "কোনো পিডিএফ মেলেনি।")}</p>}

      {groups.map((g) => (
        <section key={g.id} className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900"><FolderOpen size={18} className="text-orange-600" aria-hidden />{label(g)}</h2>
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {g.files.map((f) => {
              const on = open?.url === f.url;
              return (
                <li key={f.url} className={`glass glossy lift flex flex-col gap-3 rounded-2xl p-4 ${on ? "ring-2 ring-orange-500" : ""}`}>
                  <button onClick={() => toggle(f)} aria-pressed={on} className="flex cursor-pointer items-start gap-3 text-left">
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${on ? "accent-gradient text-white" : "bg-navy-50 text-navy-700"}`}><FileText size={20} aria-hidden /></span>
                    <span className="min-w-0">
                      <span className="block font-bold leading-snug text-slate-900">{f.title}</span>
                      <span className="mt-1 block text-xs text-slate-600">{f.source ? (lang === "bn" ? f.source.bn : f.source.en) : ""}</span>
                    </span>
                  </button>
                  {dyn(g, f) && (
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => toggle(f)} className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-sm font-semibold ring-1 ${on ? "bg-orange-50 text-orange-800 ring-orange-300" : "ring-slate-200 hover:bg-slate-100 hover:text-orange-600"}`}><FileText size={15} aria-hidden />{pick("Show original PDF", "অরিজিনাল পিডিএফ দেখুন")}</button>
                      <Link href={dyn(g, f).href} className="accent-gradient inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-white shadow"><Sparkles size={15} aria-hidden />{dyn(g, f).kind === "notes" ? pick("Notes", "নোট") : pick("Dynamic version", "ডাইনামিক সেকশন")}</Link>
                    </div>
                  )}
                  <div className="mt-auto flex flex-wrap items-center gap-2">
                    <Badge tone="slate">{mb(f.bytes)}</Badge>
                    <Badge tone="sky">PDF</Badge>
                    <span className="ml-auto flex gap-1">
                      <a href={f.url} target="_blank" rel="noreferrer" title={pick("Open in new tab", "নতুন ট্যাবে খুলুন")} aria-label={pick("Open in new tab", "নতুন ট্যাবে খুলুন")} className="grid h-9 w-9 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-orange-600"><ExternalLink size={16} aria-hidden /></a>
                      <a href={f.url} download={f.name} title={pick("Download", "ডাউনলোড")} aria-label={pick("Download", "ডাউনলোড")} className="grid h-9 w-9 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-orange-600"><Download size={16} aria-hidden /></a>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {open && (
        <section ref={preview} className="glass scroll-mt-20 overflow-hidden rounded-2xl" aria-label={pick("Preview", "প্রিভিউ")}>
          <div className="flex items-center gap-2 border-b border-slate-200 p-3">
            <FileText size={18} className="text-orange-600" aria-hidden />
            <h2 className="min-w-0 flex-1 truncate font-bold text-slate-900">{open.title}</h2>
            <a href={open.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-navy-700 hover:text-orange-600">{pick("Open full screen", "ফুল স্ক্রিনে খুলুন")}</a>
            <button onClick={() => setOpen(null)} aria-label={pick("Close preview", "প্রিভিউ বন্ধ করুন")} className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl text-slate-600 hover:bg-slate-100"><X size={18} aria-hidden /></button>
          </div>
          <iframe key={open.url} src={open.url} title={open.title} className="h-[80vh] w-full bg-white" />
        </section>
      )}
    </div>
  );
}
