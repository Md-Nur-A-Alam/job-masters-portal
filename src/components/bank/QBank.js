"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ChevronLeft, ChevronRight, Flag, Lightbulb, Loader2, RefreshCw, RotateCcw, XCircle } from "lucide-react";
import { BANK } from "@/lib/bank-meta";
import index from "@/data/bank-index.json";
import { useLocal } from "@/lib/useLocal";
import Md from "@/components/Md";
import { inputCls } from "@/components/ui";

const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const fetchJson = (n) => fetch(`/bank/${n}.json`).then((r) => r.json());
const LV = { 1: "Basic", 2: "Exam", 3: "Hard" };
const L = (i) => String.fromCharCode(65 + i);
// Short options sit 2 x 2; long options (or code/multi-line) stack 4 x 1.
const compact = (q) => !/```|\n/.test(q.q + q.options.join("")) && q.options.every((o) => String(o).length <= 22);
const mix = (lists) => { // round-robin so no big topic dominates the feed
  const out = []; const max = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < max; i++) for (const l of lists) if (i < l.length) out.push(l[i]);
  return out;
};
const readState = () => { try { return JSON.parse(localStorage.getItem("qstate")) || {}; } catch { return {}; } };

// One page of cards. Far from the viewport it is replaced by a spacer of the same height, so the DOM stays small.
function Chunk({ n, est, onCenter, children }) {
  const ref = useRef(null);
  const h = useRef(null);
  const [show, setShow] = useState(n < 2);
  useEffect(() => {
    const el = ref.current;
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && el.offsetHeight > 40) h.current = el.offsetHeight;
      if (e.isIntersecting) requestAnimationFrame(() => { if (el.offsetHeight > 40) el.parentElement?.style.setProperty("--ch", `${el.offsetHeight}px`); }); // real page height becomes the estimate for all spacers
      setShow(e.isIntersecting);
    }, { rootMargin: "1400px 0px" });
    const mid = new IntersectionObserver(([e]) => e.isIntersecting && onCenter(n), { rootMargin: "-40% 0px -55% 0px" });
    near.observe(el); mid.observe(el);
    return () => { near.disconnect(); mid.disconnect(); };
  }, [n, onCenter]);
  return <div ref={ref} data-chunk={n} style={show ? undefined : { height: h.current ?? `var(--ch, ${est}px)` }}>{show && children}</div>;
}

const Card = memo(function Card({ q, i, r, solved, tried, picked, onPick, onReset, onSelect, marked, onMark }) {
  const two = compact(q);
  const shown = r || (solved ? { choice: q.answer, correct: true, old: true } : null);
  return (
    <article className={`glass mb-2 flex break-inside-avoid flex-col rounded-xl p-2.5 ${picked ? "ring-2 ring-navy-500" : ""}`}>
      <div className="mb-1 flex items-center gap-1.5 text-[11px]">
        <input type="checkbox" checked={picked} onChange={() => onSelect(q.key)} aria-label={`Select question ${i + 1}`} className="h-3.5 w-3.5 cursor-pointer accent-navy-700" />
        <span className="grid h-5 min-w-5 place-items-center rounded-md bg-navy-800 px-1 font-extrabold text-white">{i + 1}</span>
        <span className="rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-900">{LV[q.level] || "Basic"}</span>
        {solved && <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">Solved</span>}
        {!solved && tried && <span className="rounded-full bg-rose-100 px-2 py-0.5 font-bold text-rose-800">Retry</span>}
        {(q.year || q.exam) && <span className="truncate text-slate-500">{[q.year, q.exam].filter(Boolean).join(" · ")}</span>}
        <span className="ml-auto flex items-center gap-0.5">
          {(r || solved || tried) && <button onClick={() => onReset(q)} aria-label="Reset this question" title="Reset (back to unsolved)" className="grid h-6 w-6 cursor-pointer place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-orange-700"><RotateCcw size={13} /></button>}
          <button onClick={() => onMark(q.key)} aria-pressed={!!marked} aria-label="Mark for review" title="Mark for review" className={`grid h-6 w-6 cursor-pointer place-items-center rounded-md ${marked ? "bg-orange-100 text-orange-700" : "text-slate-400 hover:text-orange-600"}`}><Flag size={13} /></button>
        </span>
      </div>
      <Md className="prose-lecture text-[0.9rem] font-semibold leading-snug">{q.q}</Md>
      <ul className={`mt-1.5 grid gap-1.5 ${two ? "grid-cols-2" : "grid-cols-1"}`}>
        {q.options.map((o, oi) => {
          const isPick = shown?.choice === oi, isRight = oi === q.answer;
          const st = shown ? (isRight ? "right" : isPick ? "wrong" : "idle") : "idle";
          const cls = { right: "bg-emerald-50 ring-emerald-500 text-emerald-950", wrong: "bg-rose-50 ring-rose-400 text-rose-950", idle: "bg-surface/70 ring-slate-200 text-slate-800 hover:ring-orange-300" }[st];
          const bd = { right: "bg-emerald-600 text-white", wrong: "bg-rose-600 text-white", idle: "bg-slate-200 text-slate-700" }[st];
          return (
            <li key={oi}>
              <button onClick={() => onPick(q, oi)} disabled={!!shown} aria-pressed={isPick}
                className={`flex min-h-8 w-full cursor-pointer items-center gap-1.5 rounded-lg px-1.5 py-1 text-left text-[0.85rem] ring-1 transition disabled:cursor-default ${cls}`}>
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-extrabold ${bd}`}>{L(oi)}</span>
                <span className="min-w-0 flex-1 break-words"><Md className="prose-lecture [&>*]:m-0 [&_p]:leading-tight">{String(o)}</Md></span>
              </button>
            </li>
          );
        })}
      </ul>
      {shown && (
        <div role="status" className={`mt-1.5 rounded-lg px-2 py-1.5 text-[0.8rem] ring-1 ${shown.correct ? "bg-emerald-50 ring-emerald-300" : "bg-rose-50 ring-rose-300"}`}>
          <div className="flex flex-wrap items-center gap-x-2 font-bold">
            {shown.correct ? <span className="inline-flex items-center gap-1 text-emerald-800"><CheckCircle2 size={14} aria-hidden /> {shown.old ? "Solved" : "Correct"} · সঠিক</span> : <span className="inline-flex items-center gap-1 text-rose-800"><XCircle size={14} aria-hidden /> Incorrect · ভুল (you chose {L(shown.choice)}) · returns later</span>}
            <span className="text-slate-800">Answer: {L(q.answer)}. {String(q.options[q.answer])}</span>
          </div>
          {q.explain && <Why text={q.explain} />}
        </div>
      )}
    </article>
  );
});

function Why({ text }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-1 flex gap-1.5">
      <Lightbulb size={14} className="mt-0.5 shrink-0 text-amber-600" aria-hidden />
      <div className="min-w-0">
        <div className={open ? "" : "line-clamp-2"}><Md className="prose-lecture text-[0.8rem] [&>*]:m-0">{text}</Md></div>
        {text.length > 110 && <button onClick={() => setOpen((o) => !o)} className="cursor-pointer text-[11px] font-semibold text-orange-700 underline">{open ? "Less" : "More"}</button>}
      </div>
    </div>
  );
}

export default function QBank() {
  const sp = useSearchParams();
  const [qstate, setQstate] = useLocal("qstate", {});
  const [src, setSrc] = useState(sp.get("topic") || "all");
  const [level, setLevel] = useState("all");
  const [tab, setTab] = useState("unsolved"); // unsolved | solved | all
  const [per, setPer] = useState(18);
  const [base, setBase] = useState([]);
  const [scope, setScope] = useState([]); // every id in the chosen source + level (counts and full reset)
  const [extra, setExtra] = useState([]); // wrong answers re-queued at the end of the feed
  const [res, setRes] = useState({});
  const [marked, setMarked] = useState({});
  const [sel, setSel] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const retry = useRef(0);

  const load = useCallback(async () => {
    setLoading(true);
    const st = readState();
    const lv = (q) => (q.type ? q.type === "mcq" : true) && (level === "all" || String(q.level) === level);
    let lists;
    if (src === "all") lists = await Promise.all(BANK.topics.map((t) => fetchJson(t.id)));
    else { const raw = await fetchJson(src); lists = [Array.isArray(raw) ? raw : raw.questions]; }
    lists = lists.map((l) => l.filter(lv));
    const part = (f) => mix(lists.map((l) => shuffle(l.filter(f))));
    const fresh = part((q) => !st[q.id]), wrong = part((q) => st[q.id] && !st[q.id].ok), solved = part((q) => st[q.id]?.ok);
    const order = tab === "solved" ? solved : tab === "all" ? [...fresh, ...wrong, ...solved] : [...fresh, ...wrong]; // wrong ones rotate to the back
    setBase(order.map((q) => ({ ...q, key: q.id })));
    setScope(lists.flat().map((q) => q.id));
    setExtra([]); setRes({}); setSel({}); setPage(0); retry.current = 0;
    setLoading(false);
  }, [src, level, tab]);
  useEffect(() => { load(); }, [load]);

  const list = useMemo(() => base.concat(extra), [base, extra]);
  const pages = Math.max(1, Math.ceil(list.length / per));
  const chunks = useMemo(() => Array.from({ length: pages }, (_, p) => list.slice(p * per, p * per + per)), [list, per, pages]);
  const solvedN = useMemo(() => scope.reduce((n, id) => n + (qstate[id]?.ok ? 1 : 0), 0), [scope, qstate]);
  const triedN = useMemo(() => scope.reduce((n, id) => n + (qstate[id] && !qstate[id].ok ? 1 : 0), 0), [scope, qstate]);
  const sessCorrect = Object.values(res).filter((r) => r.correct).length;
  const sessWrong = Object.values(res).filter((r) => !r.correct).length;
  const topicItem = BANK.topics.find((t) => t.id === src);
  const selN = Object.keys(sel).length;

  const pick = useCallback((q, i) => {
    const correct = i === q.answer;
    setRes((r) => (r[q.key] ? r : { ...r, [q.key]: { choice: i, correct } }));
    setQstate((s) => ({ ...s, [q.id]: { ok: correct, at: Date.now() } }));
    if (!correct && tab !== "solved") setExtra((e) => [...e, { ...q, key: `${q.id}#r${++retry.current}` }]); // rotate back to the end
  }, [setQstate, tab]);
  const resetOne = useCallback((q) => {
    setQstate((s) => { const n = { ...s }; delete n[q.id]; return n; });
    setRes((r) => { const n = { ...r }; delete n[q.key]; return n; });
  }, [setQstate]);
  const toggleSel = useCallback((k) => setSel((s) => { const n = { ...s }; if (n[k]) delete n[k]; else n[k] = 1; return n; }), []);
  const toggleMark = useCallback((k) => setMarked((m) => ({ ...m, [k]: !m[k] })), []);

  function resetSelected() {
    const ids = new Set(list.filter((q) => sel[q.key]).map((q) => q.id));
    setQstate((s) => { const n = { ...s }; ids.forEach((id) => delete n[id]); return n; });
    setRes((r) => { const n = { ...r }; list.forEach((q) => sel[q.key] && delete n[q.key]); return n; });
    setSel({});
  }
  function resetAll() {
    if (!window.confirm(`Reset all ${scope.length} questions in this view back to unsolved?`)) return;
    const ids = new Set(scope);
    setQstate((s) => { const n = { ...s }; ids.forEach((id) => delete n[id]); localStorage.setItem("qstate", JSON.stringify(n)); return n; });
    load();
  }
  const selectAll = () => setSel(selN === list.length ? {} : Object.fromEntries(list.map((q) => [q.key, 1])));
  const goPage = (p) => { const t = Math.min(pages - 1, Math.max(0, p)); document.querySelector(`[data-chunk="${t}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const onCenter = useCallback((n) => setPage(n), []);
  const est = Math.ceil(per / 3) * 300;
  const near = Array.from({ length: pages }, (_, p) => p).filter((p) => p === 0 || p === pages - 1 || Math.abs(p - page) <= 2);
  const tabs = [["unsolved", "Unsolved", scope.length - solvedN], ["solved", "Solved", solvedN], ["all", "All", scope.length]];

  return (
    <div className="space-y-2">
      <header className="glass glossy flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl px-3 py-2">
        <div className="min-w-0">
          <h1 className="text-base font-extrabold leading-tight text-slate-900">MCQ Question Bank</h1>
          <p className="truncate text-xs text-slate-600">{src === "archive" ? "Past questions" : src === "all" ? "Mixed topics" : topicItem?.name} · {scope.length.toLocaleString()} questions</p>
        </div>
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Queue">
          {tabs.map(([v, l, n]) => (
            <button key={v} role="tab" aria-selected={tab === v} onClick={() => setTab(v)} className={`min-h-8 cursor-pointer rounded-lg px-2.5 text-sm font-bold ${tab === v ? "accent-gradient text-white shadow" : "text-slate-700"}`}>
              {l} <span className="text-xs font-semibold opacity-80">{n.toLocaleString()}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <select aria-label="Source" className={inputCls} value={src} onChange={(e) => setSrc(e.target.value)}>
            <option value="all">All topics (mixed)</option><option value="archive">Past questions ({index.archive.count})</option>
            {BANK.topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <select aria-label="Level" className={inputCls} value={level} onChange={(e) => setLevel(e.target.value)}><option value="all">Any level</option><option value="1">Basic</option><option value="2">Exam level</option><option value="3">Hard</option></select>
          <select aria-label="Questions per page" className={inputCls} value={per} onChange={(e) => setPer(+e.target.value)}>{[6, 9, 12, 18, 30].map((n) => <option key={n} value={n}>{n}/page</option>)}</select>
        </div>
        <div className="ml-auto flex items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1 font-bold text-emerald-700" title="Correct this session"><CheckCircle2 size={16} aria-hidden />{sessCorrect}</span>
          <span className="inline-flex items-center gap-1 font-bold text-rose-700" title="Wrong this session"><XCircle size={16} aria-hidden />{sessWrong}</span>
          <span className="hidden text-xs text-slate-600 sm:inline">{solvedN.toLocaleString()} solved · {triedN.toLocaleString()} to retry</span>
          <button onClick={load} title="Refresh queue (unsolved first, wrong ones rotate back)" aria-label="Refresh queue" className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg ring-1 ring-slate-300"><RefreshCw size={15} /></button>
          <button onClick={resetAll} className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-bold text-rose-700 ring-1 ring-rose-300 hover:bg-rose-50"><RotateCcw size={13} aria-hidden /> Reset all</button>
        </div>
      </header>

      {!!list.length && (
        <div className="glass flex flex-wrap items-center gap-2 rounded-xl px-3 py-1.5 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-slate-800">
            <input type="checkbox" checked={selN > 0 && selN === list.length} onChange={selectAll} className="h-3.5 w-3.5 accent-navy-700" /> Select all ({list.length.toLocaleString()})
          </label>
          {selN > 0 && <>
            <span className="font-bold text-navy-800">{selN} selected</span>
            <button onClick={resetSelected} className="inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-lg bg-orange-600 px-2.5 font-bold text-white"><RotateCcw size={12} aria-hidden /> Reset selected</button>
            <button onClick={() => setSel({})} className="cursor-pointer font-semibold text-slate-600 underline">Clear</button>
          </>}
          <span className="ml-auto text-slate-500">Wrong answers return to the end of the queue · reset any question to solve it again</span>
        </div>
      )}

      {loading ? <div className="glass grid h-72 place-items-center rounded-2xl"><Loader2 className="animate-spin" aria-label="Loading" /></div>
        : !list.length ? (
          <div className="glass rounded-2xl p-8 text-center text-slate-700">
            {tab === "unsolved" ? "Nothing left unsolved here. Great work! Check the Solved tab, or reset questions to practise again." : "No questions here yet."}
            {topicItem && <div className="mt-2"><Link href={`/bank/${topicItem.id}`} className="text-sm font-semibold text-orange-700 underline">Read the lesson</Link></div>}
          </div>
        ) : (
          <div className="@container">
            {chunks.map((items, n) => (
              <Chunk key={n} n={n} est={est} onCenter={onCenter}>
                <div className="gap-2 pb-2 [column-gap:0.5rem] @xl:columns-2 @4xl:columns-3">
                  {items.map((q, k) => (
                    <Card key={q.key} q={q} i={n * per + k} r={res[q.key]} solved={!!qstate[q.id]?.ok} tried={!!qstate[q.id] && !qstate[q.id].ok}
                      picked={!!sel[q.key]} marked={!!marked[q.key]} onPick={pick} onReset={resetOne} onSelect={toggleSel} onMark={toggleMark} />
                  ))}
                </div>
              </Chunk>
            ))}
            <div className="sticky bottom-2 z-[800] mt-1 flex justify-center">
              <div className="glass glossy flex flex-wrap items-center justify-center gap-1.5 rounded-2xl px-2 py-1.5 shadow-lg">
                <button onClick={() => goPage(page - 1)} disabled={page === 0} aria-label="Previous page" className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg ring-1 ring-slate-300 disabled:opacity-40"><ChevronLeft size={16} /></button>
                {near.map((p, i) => (
                  <span key={p} className="flex items-center gap-1.5">
                    {i > 0 && p - near[i - 1] > 1 && <span className="text-slate-400">…</span>}
                    <button onClick={() => goPage(p)} aria-current={p === page} className={`h-8 min-w-8 cursor-pointer rounded-lg px-2 text-xs font-bold ring-1 ${p === page ? "bg-navy-800 text-white ring-navy-800" : "text-slate-700 ring-slate-300"}`}>{p + 1}</button>
                  </span>
                ))}
                <button onClick={() => goPage(page + 1)} disabled={page === pages - 1} aria-label="Next page" className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg ring-1 ring-slate-300 disabled:opacity-40"><ChevronRight size={16} /></button>
                <label className="ml-1 flex items-center gap-1 text-xs text-slate-600">Go to
                  <input type="number" min={1} max={pages} defaultValue={page + 1} key={page} onKeyDown={(e) => e.key === "Enter" && goPage(+e.currentTarget.value - 1)} className="h-8 w-14 rounded-lg px-1 text-center text-xs ring-1 ring-slate-300" aria-label="Go to page" />
                  <span>/ {pages.toLocaleString()}</span>
                </label>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}
