"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookMarked, CheckCircle2, Circle, FileText, Languages, ListTree, Sparkles } from "lucide-react";
import { META, SECTIONS } from "./os-data";
import { BankerSolver, DeadlockGraph, Gantt, OsFunctions, OsLayers, PageGrid, PageSim, Quiz, SchedSim, SingleMcq, StateDiagram } from "./OsLabs";
import { Badge, PageHeader } from "@/components/ui";
import { useLocal } from "@/lib/useLocal";

// ---- text with *underlined* and **bold** markup ----------------------------
function Inline({ text }) {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>;
    if (part.startsWith("*")) return <span key={i} className="rounded-sm bg-orange-100/70 px-0.5 underline decoration-orange-500 decoration-2 underline-offset-2">{part.slice(1, -1)}</span>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}
const Rich = ({ text }) => text.split("\n\n").map((para, i) => <p key={i} className={i ? "mt-2" : ""}>{para.split("\n").map((l, j) => <Fragment key={j}>{j > 0 && <br />}<Inline text={l} /></Fragment>)}</p>);

const TONE = {
  sky: "bg-sky-50/80 ring-sky-200", amber: "bg-orange-50/80 ring-orange-200", emerald: "bg-emerald-50/80 ring-emerald-200", rose: "bg-rose-50/80 ring-rose-200",
};

const PgChip = ({ pg }) => (pg ? <span className="ml-2 shrink-0 select-none rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-slate-500 ring-1 ring-slate-200" title="Page number in the book">p.{pg}</span> : null);

const pagesOf = (pg) => {
  const m = String(pg ?? "").match(/\d+/g);
  if (!m) return [];
  const [a, b] = [+m[0], +(m[1] ?? m[0])];
  return Array.from({ length: Math.max(1, b - a + 1) }, (_, k) => a + k);
};

function Block({ b, anchor }) {
  const wrap = (children, cls = "") => (
    <div id={anchor?.[0]} className={`scroll-mt-24 ${cls}`}>{anchor?.slice(1).map((a) => <span key={a} id={a} className="block h-0 scroll-mt-24" />)}{children}</div>
  );
  switch (b.t) {
    case "p":
      return wrap(<p className="leading-relaxed text-slate-800"><Inline text={b.text} /><PgChip pg={b.pg} /></p>);
    case "h":
      return wrap(<h3 className="mt-2 flex items-center text-lg font-extrabold text-slate-900"><Inline text={b.text} /><PgChip pg={b.pg} /></h3>);
    case "ul":
      return wrap(<ul className="space-y-1.5 pl-1 text-slate-800">{b.items.map((x, i) => <li key={i} className="flex gap-2 leading-relaxed"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" aria-hidden /><span><Inline text={x} />{i === 0 && <PgChip pg={b.pg} />}</span></li>)}</ul>);
    case "ol":
      return wrap(<ol className="space-y-2 text-slate-800">{b.items.map((x, i) => <li key={i} className="flex gap-3 leading-relaxed"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy-50 text-xs font-extrabold text-navy-800 ring-1 ring-navy-200">{i + 1}</span><div className="min-w-0"><Rich text={x} />{i === 0 && <PgChip pg={b.pg} />}</div></li>)}</ol>);
    case "cards":
      return wrap(
        <div className="grid gap-3 md:grid-cols-2">
          {b.items.map((c, i) => (
            <article key={i} className="rounded-xl bg-surface/70 p-3.5 ring-1 ring-slate-200">
              <header className="flex flex-wrap items-center gap-2"><h4 className="font-extrabold text-slate-900">{c.name}</h4>{c.key && <Badge tone="amber">{c.key}</Badge>}{i === 0 && <PgChip pg={b.pg} />}</header>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700"><Inline text={c.text} /></p>
            </article>
          ))}
        </div>,
      );
    case "table":
      return wrap(
        <div className="overflow-x-auto rounded-xl ring-1 ring-slate-300">
          {b.title && <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-800">{b.extra && <Badge tone="amber">Added</Badge>}{b.title}</div>}
          <table className="w-full min-w-[420px] border-collapse text-left text-sm">
            <thead><tr className="bg-slate-200/80 text-slate-900">{b.head.map((h, i) => <th key={i} className="border-b border-slate-300 p-2.5 font-extrabold">{h}{i === b.head.length - 1 && <PgChip pg={b.pg} />}</th>)}</tr></thead>
            <tbody>{b.rows.map((r, i) => <tr key={i} className="border-t border-slate-200 odd:bg-surface/60 even:bg-slate-50/60">{r.map((c, j) => <td key={j} className="p-2.5 align-top text-slate-800 tabular-nums"><Inline text={c} /></td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
    case "callout":
      return wrap(
        <aside className={`rounded-xl p-3.5 ring-1 ${TONE[b.tone] || TONE.sky}`}>
          <div className="mb-1 flex items-center gap-2 font-extrabold text-slate-900">{b.extra && <Badge tone="amber">Added</Badge>}{b.title}<PgChip pg={b.pg} /></div>
          <div className="text-sm leading-relaxed text-slate-800"><Rich text={b.text} /></div>
        </aside>,
      );
    case "fix":
      return wrap(
        <aside className="rounded-xl bg-amber-50/80 p-3.5 ring-1 ring-amber-300" style={{ background: "color-mix(in srgb, #f59e0b 12%, var(--color-surface))" }}>
          <div className="mb-1 font-extrabold text-amber-800">⚠ {b.title}</div>
          <div className="text-sm leading-relaxed text-slate-800"><Rich text={b.text} /></div>
        </aside>,
      );
    case "steps":
      return wrap(
        <ol className="space-y-1.5">{b.items.map(([s, what, res], i) => (
          <li key={i} className="grid gap-x-3 gap-y-0.5 rounded-lg bg-surface/70 p-2.5 ring-1 ring-slate-200 sm:grid-cols-[5rem_1fr]">
            <Badge tone="slate">{s}</Badge>
            <span className="text-sm leading-relaxed text-slate-800">{what} <b className="text-slate-900"><Inline text={res} /></b>{i === 0 && <PgChip pg={b.pg} />}</span>
          </li>))}</ol>,
      );
    case "gantt":
      return wrap(<div className="flex items-start"><div className="min-w-0 flex-1"><Gantt bars={b.bars} title="Gantt chart" /></div><PgChip pg={b.pg} /></div>);
    case "mcq":
      return wrap(<SingleMcq id={b.id} q={b.q} options={b.options} ans={b.ans} why={b.why} src={b.src} />);
    case "c":
      return wrap(
        <div className="flex items-start gap-1">
          <div className="min-w-0 flex-1">
            {b.c === "osLayers" && <OsLayers />}
            {b.c === "osFunctions" && <OsFunctions />}
            {b.c === "stateDiagram" && <StateDiagram />}
            {b.c === "deadlockGraph" && <DeadlockGraph />}
            {b.c === "pageGrid" && <PageGrid algo={b.algo} frames={b.frames} refs={b.refs} />}
            {b.c === "pageSim" && <PageSim />}
            {b.c === "schedSim" && <SchedSim />}
            {b.c === "bankerSolver" && <BankerSolver />}
            {b.c === "quiz" && <Quiz />}
          </div>
          <PgChip pg={b.pg} />
        </div>,
      );
    default:
      return null;
  }
}

export default function OsNotes() {
  const [extra, setExtra] = useLocal("os-notes-extra", true);
  const [bn, setBn] = useLocal("os-notes-bn", true);
  const [done, setDone] = useLocal("os-notes-done", {});
  const [active, setActive] = useState(SECTIONS[0].id);
  const [prog, setProg] = useState(0);

  const sections = useMemo(() => SECTIONS.filter((s) => extra || !s.extra), [extra]);
  const anchors = useMemo(() => {
    const seen = {};
    const map = new Map();
    SECTIONS.forEach((s) => s.blocks.forEach((b) => pagesOf(b.pg).forEach((p) => { if (!seen[p]) { seen[p] = `pg-${p}`; map.set(b, [...(map.get(b) || []), `pg-${p}`]); } })));
    return { map, pages: Object.keys(seen).map(Number).sort((a, b) => a - b) };
  }, []);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(`sec-${s.id}`)).filter(Boolean);
    const io = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (vis) setActive(vis.target.id.slice(4));
    }, { rootMargin: "-80px 0px -65% 0px" });
    els.forEach((e) => io.observe(e));
    const onScroll = () => { const h = document.documentElement; setProg(Math.min(100, Math.max(0, (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100))); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, [sections]);

  const groups = [...new Set(sections.map((s) => s.group))];
  const real = sections.filter((s) => !s.extra);
  const doneN = real.filter((s) => done[s.id]).length;
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="space-y-5">
      <div className="fixed inset-x-0 top-0 z-40 h-1 bg-transparent" aria-hidden><div className="h-full accent-gradient transition-[width] duration-150" style={{ width: `${prog}%` }} /></div>
      <Link href="/dynamic" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-orange-600"><ArrowLeft size={15} aria-hidden /> Dynamic notes</Link>
      <PageHeader icon={Sparkles} eyebrow={`${META.book} · book pages ${META.pages[0]}–${META.pages[1]}`} title={`${META.title}: dynamic notes`}
        subtitle="The 14 scanned pages rewritten block by block in the original order. Underlined phrases of the original are highlighted, book page numbers sit beside every block, and the figures are rebuilt as interactive diagrams. Items marked Added are extras on top of the book.">
        <div className="flex flex-wrap items-center gap-2">
          <a href={META.pdf} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold ring-1 ring-slate-200 hover:bg-slate-100 hover:text-orange-600"><FileText size={15} aria-hidden /> Show original PDF</a>
        </div>
      </PageHeader>

      <div className="glass flex flex-wrap items-center gap-3 rounded-2xl p-3">
        <Badge tone="emerald">{doneN}/{real.length} sections done</Badge>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={extra} onChange={(e) => setExtra(e.target.checked)} /> Show added extras and simulators</label>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700"><Languages size={15} aria-hidden /><input type="checkbox" checked={bn} onChange={(e) => setBn(e.target.checked)} /> বাংলা সারাংশ</label>
        <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto" aria-label="Jump to book page">
          <BookMarked size={15} className="text-slate-500" aria-hidden />
          {anchors.pages.map((p) => <button key={p} onClick={() => jump(`pg-${p}`)} className="cursor-pointer rounded-md px-1.5 py-0.5 text-xs font-bold tabular-nums text-navy-700 ring-1 ring-slate-200 hover:bg-orange-50 hover:text-orange-700" title={`Jump to book page ${p}`}>{p}</button>)}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <nav aria-label="Sections" className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto">
          <details open className="glass rounded-2xl p-3 lg:!block" >
            <summary className="flex cursor-pointer items-center gap-2 font-bold text-slate-900 lg:pointer-events-none"><ListTree size={16} aria-hidden /> Contents</summary>
            <div className="mt-2 space-y-3">
              {groups.map((g) => (
                <div key={g}>
                  <div className="mb-1 text-[11px] font-extrabold uppercase tracking-widest text-orange-600">{g}</div>
                  <ul className="space-y-0.5">
                    {sections.filter((s) => s.group === g).map((s) => (
                      <li key={s.id}>
                        <button onClick={() => jump(`sec-${s.id}`)} aria-current={active === s.id ? "true" : undefined}
                          className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition ${active === s.id ? "bg-orange-50 font-bold text-orange-800" : "text-slate-700 hover:bg-slate-100"}`}>
                          {done[s.id] ? <CheckCircle2 size={14} className="shrink-0 text-emerald-600" aria-hidden /> : <Circle size={14} className="shrink-0 text-slate-300" aria-hidden />}
                          <span className="min-w-0 flex-1 truncate">{s.title}</span>
                          <span className="shrink-0 text-[10px] tabular-nums text-slate-400">{s.pages === "added" ? "+" : s.pages}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        </nav>

        <div className="min-w-0 space-y-5">
          {sections.map((s, n) => (
            <section key={s.id} id={`sec-${s.id}`} className="glass glossy scroll-mt-24 rounded-2xl p-4 sm:p-5">
              <header className="mb-4 flex flex-wrap items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl brand-gradient text-sm font-extrabold text-white">{n + 1}</span>
                <h2 className="min-w-0 flex-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">{s.title}</h2>
                {s.pages !== "added" ? <Badge tone="sky">Book p.{s.pages}</Badge> : <Badge tone="amber">Added</Badge>}
                {!s.extra && (
                  <button onClick={() => setDone((d) => ({ ...d, [s.id]: !d[s.id] }))} aria-pressed={!!done[s.id]}
                    className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold ring-1 transition ${done[s.id] ? "bg-emerald-50 text-emerald-800 ring-emerald-300" : "text-slate-600 ring-slate-200 hover:bg-slate-100"}`}>
                    {done[s.id] ? <CheckCircle2 size={14} aria-hidden /> : <Circle size={14} aria-hidden />}{done[s.id] ? "Done" : "Mark done"}
                  </button>
                )}
              </header>
              <div className="space-y-3.5">
                {s.blocks.map((b, k) => {
                  if (b.extra && !extra) return null;
                  if (b.t === "bn") return bn ? (
                    <details key={k} className="rounded-xl bg-emerald-50/60 p-3 ring-1 ring-emerald-200" style={{ background: "color-mix(in srgb, #10b981 9%, var(--color-surface))" }}>
                      <summary className="cursor-pointer text-sm font-bold text-emerald-800">সহজ কথায় (বাংলা সারাংশ)</summary>
                      <p className="mt-2 text-sm leading-relaxed text-slate-800">{b.text}</p>
                    </details>
                  ) : null;
                  return <Block key={k} b={b} anchor={anchors.map.get(b)} />;
                })}
              </div>
            </section>
          ))}
          <p className="px-1 pb-8 text-center text-xs text-slate-500">Source: {META.book}, Operating System, book pages {META.pages[0]}–{META.pages[1]} · {META.source.en}</p>
        </div>
      </div>
    </div>
  );
}
