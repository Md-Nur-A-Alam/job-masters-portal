"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Clock, Flag, LayoutGrid, Lightbulb, Loader2, RotateCcw, XCircle } from "lucide-react";
import { BANK } from "@/lib/bank-meta";
import index from "@/data/bank-index.json";
import { useLocal } from "@/lib/useLocal";
import Md from "@/components/Md";
import { ProgressRing, inputCls } from "@/components/ui";

const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const fetchJson = (n) => fetch(`/bank/${n}.json`).then((r) => r.json());
const LV = { 1: "Basic", 2: "Exam", 3: "Hard" };
const L = (i) => String.fromCharCode(65 + i);
const fmt = (s) => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
// Short options sit 2 x 2; long options (or code/multi-line) stack 4 x 1.
const compact = (q) => !/```|\n/.test(q.q + q.options.join("")) && q.options.every((o) => String(o).length <= 22);

export default function QBank() {
  const sp = useSearchParams();
  const [, setQstate] = useLocal("qstate", {});
  const [src, setSrc] = useState(sp.get("topic") || "all");
  const [level, setLevel] = useState("all");
  const [count, setCount] = useState(30);
  const [per, setPer] = useState(12);
  const [mode, setMode] = useState("practice");
  const [qs, setQs] = useState([]);
  const [res, setRes] = useState({});
  const [marked, setMarked] = useState({});
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [startAt, setStartAt] = useState(Date.now());
  const [now, setNow] = useState(Date.now());
  const [endAt, setEndAt] = useState(null);
  const [navOpen, setNavOpen] = useState(true);
  const top = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    const ok = (q) => (q.type ? q.type === "mcq" : true) && (level === "all" || String(q.level) === level);
    let picked;
    if (src === "all") { // even spread over topics so big generated topics do not dominate
      const parts = await Promise.all(BANK.topics.map(async (t) => shuffle((await fetchJson(t.id)).filter(ok))));
      const take = count >= 1e6 ? Infinity : Math.ceil(count / parts.length);
      picked = shuffle(parts.flatMap((a) => a.slice(0, take))).slice(0, count);
    } else {
      const raw = await fetchJson(src);
      const pool = Array.isArray(raw) ? raw : raw.questions;
      picked = shuffle(pool.filter(ok)).slice(0, count);
    }
    setQs(picked); setRes({}); setMarked({}); setPage(0); setDone(false);
    setStartAt(Date.now()); setNow(Date.now()); setEndAt(null); setLoading(false);
  }, [src, level, count]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const exam = mode === "exam";
  const elapsed = Math.floor(((done && endAt ? endAt : now) - startAt) / 1000);
  const left = Math.max(0, qs.length * 45 - elapsed);
  useEffect(() => { if (exam && qs.length && !done && left === 0) submit(); }); // eslint-disable-line react-hooks/exhaustive-deps

  const pages = Math.max(1, Math.ceil(qs.length / per));
  const shown = qs.slice(page * per, page * per + per);
  const answered = Object.keys(res).length;
  const correct = qs.filter((x) => res[x.id]?.correct).length;
  const wrong = qs.filter((x) => res[x.id] && !res[x.id].correct).length;
  const reveal = !exam || done;
  const accuracy = answered ? correct / answered : 0;
  const topicItem = BANK.topics.find((t) => t.id === src);
  const topicName = src === "archive" ? "Past questions" : src === "all" ? "Mixed topics" : topicItem?.name;

  function submit() {
    setQstate((s) => ({ ...s, ...Object.fromEntries(qs.map((x) => [x.id, { ok: !!res[x.id]?.correct, at: Date.now() }])) }));
    setEndAt(Date.now()); setDone(true);
  }
  function pick(q, i) {
    if (done || (!exam && res[q.id])) return;
    setRes((r) => ({ ...r, [q.id]: { choice: i, correct: i === q.answer } }));
    if (!exam) setQstate((s) => ({ ...s, [q.id]: { ok: i === q.answer, at: Date.now() } }));
  }
  const goPage = (p) => { setPage(Math.min(pages - 1, Math.max(0, p))); requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" })); };
  const jump = (i) => { setPage(Math.floor(i / per)); setTimeout(() => document.getElementById(`q-${i}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 60); };
  const chip = (x) => { const r = res[x.id]; if (!r) return "bg-surface/80 text-slate-600 ring-slate-200"; if (exam && !done) return "bg-navy-100 text-navy-900 ring-navy-300"; return r.correct ? "bg-emerald-100 text-emerald-900 ring-emerald-300" : "bg-rose-100 text-rose-900 ring-rose-300"; };

  return (
    <div className="space-y-2" ref={top}>
      <header className="glass glossy flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl px-3 py-2">
        <div className="min-w-0">
          <h1 className="text-base font-extrabold leading-tight text-slate-900">MCQ Question Bank</h1>
          <p className="truncate text-xs text-slate-600">{topicName || "Mixed"} · {qs.length} questions</p>
        </div>
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1" role="group" aria-label="Mode">
          {[["practice", "Practice"], ["exam", "Exam"]].map(([v, l]) => (
            <button key={v} onClick={() => { setMode(v); load(); }} aria-pressed={mode === v} className={`min-h-8 cursor-pointer rounded-lg px-3 text-sm font-bold ${mode === v ? "accent-gradient text-white shadow" : "text-slate-700"}`}>{l}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <select aria-label="Source" className={inputCls} value={src} onChange={(e) => setSrc(e.target.value)}>
            <option value="all">All topics (mixed)</option><option value="archive">Past questions ({index.archive.count})</option>
            {BANK.topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <select aria-label="Level" className={inputCls} value={level} onChange={(e) => setLevel(e.target.value)}><option value="all">Any level</option><option value="1">Basic</option><option value="2">Exam level</option><option value="3">Hard</option></select>
          <select aria-label="Questions" className={inputCls} value={count} onChange={(e) => setCount(+e.target.value)}>{[[12, "12 Qs"], [30, "30 Qs"], [60, "60 Qs"], [120, "120 Qs"], [250, "250 Qs"], [500, "500 Qs"], [1000, "1,000 Qs"], [2500, "2,500 Qs"], [1e6, "All questions"]].map(([n, l]) => <option key={n} value={n}>{l}</option>)}</select>
          <select aria-label="Per page" className={inputCls} value={per} onChange={(e) => { setPer(+e.target.value); setPage(0); }}>{[6, 9, 12, 18, 30, 60].map((n) => <option key={n} value={n}>{n}/page</option>)}</select>
        </div>
        <div className="ml-auto flex items-center gap-3 text-sm">
          <span className="inline-flex items-center gap-1 font-bold text-emerald-700" title="Correct"><CheckCircle2 size={16} aria-hidden />{exam && !done ? answered : correct}</span>
          {!(exam && !done) && <span className="inline-flex items-center gap-1 font-bold text-rose-700" title="Wrong"><XCircle size={16} aria-hidden />{wrong}</span>}
          <span className="text-xs text-slate-600">{answered}/{qs.length} done</span>
          <ProgressRing value={accuracy} size={34} stroke={4} label={`Accuracy ${Math.round(accuracy * 100)}%`} />
          <span className="inline-flex items-center gap-1 text-slate-900"><Clock size={16} aria-hidden /><b className="tabular-nums">{fmt(exam ? left : elapsed)}</b></span>
          {exam && !done && <button onClick={submit} className="accent-gradient min-h-8 cursor-pointer rounded-lg px-3 text-sm font-bold text-white">Submit</button>}
          <button onClick={load} aria-label="Reset" title="Reset" className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg ring-1 ring-slate-300"><RotateCcw size={15} /></button>
        </div>
      </header>

      {done && <div className="glass rounded-xl px-3 py-2 text-sm font-bold text-navy-900">Final score: {correct} / {qs.length} · {Math.round((correct / Math.max(1, qs.length)) * 100)}%{topicItem && <Link href={`/bank/${topicItem.id}`} className="ml-3 text-xs font-semibold text-orange-700 underline">Read the lesson</Link>}</div>}

      {!!qs.length && (
        <div className="glass rounded-xl px-3 py-1.5">
          <button onClick={() => setNavOpen((o) => !o)} aria-expanded={navOpen} className="flex w-full cursor-pointer items-center gap-2 text-xs font-extrabold text-slate-800">
            <LayoutGrid size={14} aria-hidden /> Question navigator <span className="font-normal text-slate-500">· প্রশ্ন তালিকা</span>
            <ChevronDown size={14} className={`ml-auto transition ${navOpen ? "rotate-180" : ""}`} aria-hidden />
          </button>
          {navOpen && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {qs.map((x, i) => (qs.length > 300 && Math.floor(i / per) !== page) ? null : (
                <button key={x.id} onClick={() => jump(i)} aria-label={`Question ${i + 1}`} aria-current={Math.floor(i / per) === page}
                  className={`relative grid h-6 min-w-6 cursor-pointer place-items-center rounded-md px-1 text-[11px] font-bold ring-1 ${chip(x)} ${Math.floor(i / per) === page ? "outline outline-2 outline-navy-600" : ""}`}>
                  {i + 1}{marked[x.id] && <Flag size={8} className="absolute -right-0.5 -top-0.5 text-orange-600" aria-label="Marked" />}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {loading ? <div className="glass grid h-72 place-items-center rounded-2xl"><Loader2 className="animate-spin" aria-label="Loading" /></div>
        : !qs.length ? <div className="glass rounded-2xl p-8 text-center text-slate-700">No questions match this filter. Try another level or source.</div> : (
        <div className="@container">
          <div className="grid items-start gap-2 @xl:grid-cols-2 @4xl:grid-cols-3">
            {shown.map((q, k) => {
              const i = page * per + k; const r = res[q.id]; const two = compact(q);
              return (
                <article key={q.id} id={`q-${i}`} className="glass flex scroll-mt-20 flex-col rounded-xl p-2.5">
                  <div className="mb-1 flex items-center gap-1.5 text-[11px]">
                    <span className="grid h-5 min-w-5 place-items-center rounded-md bg-navy-800 px-1 font-extrabold text-white">{i + 1}</span>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-900">{LV[q.level] || "Basic"}</span>
                    {(q.year || q.exam) && <span className="truncate text-slate-500">{[q.year, q.exam].filter(Boolean).join(" · ")}</span>}
                    <button onClick={() => setMarked((m) => ({ ...m, [q.id]: !m[q.id] }))} aria-pressed={!!marked[q.id]} aria-label="Mark for review" title="Mark for review" className={`ml-auto grid h-6 w-6 cursor-pointer place-items-center rounded-md ${marked[q.id] ? "bg-orange-100 text-orange-700" : "text-slate-400 hover:text-orange-600"}`}><Flag size={13} /></button>
                  </div>
                  <Md className="prose-lecture text-[0.9rem] font-semibold leading-snug">{q.q}</Md>
                  <ul className={`mt-1.5 grid gap-1.5 ${two ? "grid-cols-2" : "grid-cols-1"}`}>
                    {q.options.map((o, oi) => {
                      const isPick = r?.choice === oi, isRight = oi === q.answer;
                      const st = reveal && (r || done) ? (isRight ? "right" : isPick ? "wrong" : "idle") : isPick ? "picked" : "idle";
                      const cls = { right: "bg-emerald-50 ring-emerald-500 text-emerald-950", wrong: "bg-rose-50 ring-rose-400 text-rose-950", picked: "bg-navy-50 ring-navy-500 text-navy-900", idle: "bg-surface/70 ring-slate-200 text-slate-800 hover:ring-orange-300" }[st];
                      const bd = { right: "bg-emerald-600 text-white", wrong: "bg-rose-600 text-white", picked: "bg-navy-800 text-white", idle: "bg-slate-200 text-slate-700" }[st];
                      return (
                        <li key={oi}>
                          <button onClick={() => pick(q, oi)} disabled={done || (!exam && !!r)} aria-pressed={isPick}
                            className={`flex min-h-8 w-full cursor-pointer items-center gap-1.5 rounded-lg px-1.5 py-1 text-left text-[0.85rem] ring-1 transition disabled:cursor-default ${cls}`}>
                            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-extrabold ${bd}`}>{L(oi)}</span>
                            <span className="min-w-0 flex-1 break-words"><Md className="prose-lecture [&>*]:m-0 [&_p]:leading-tight">{String(o)}</Md></span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  {reveal && (r || done) && (
                    <div role="status" className={`mt-1.5 rounded-lg px-2 py-1.5 text-[0.8rem] ring-1 ${r?.correct ? "bg-emerald-50 ring-emerald-300" : r ? "bg-rose-50 ring-rose-300" : "bg-slate-100 ring-slate-200"}`}>
                      <div className="flex flex-wrap items-center gap-x-2 font-bold">
                        {r?.correct ? <span className="inline-flex items-center gap-1 text-emerald-800"><CheckCircle2 size={14} aria-hidden /> Correct · সঠিক</span> : r ? <span className="inline-flex items-center gap-1 text-rose-800"><XCircle size={14} aria-hidden /> Incorrect · ভুল (you chose {L(r.choice)})</span> : <span className="text-slate-700">Skipped</span>}
                        <span className="text-slate-800">Answer: {L(q.answer)}. {String(q.options[q.answer])}</span>
                      </div>
                      {q.explain && <Why text={q.explain} />}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
            <button onClick={() => goPage(page - 1)} disabled={page === 0} aria-label="Previous page" className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg ring-1 ring-slate-300 disabled:opacity-40"><ChevronLeft size={16} /></button>
            {Array.from({ length: pages }, (_, p) => p).filter((p) => p === 0 || p === pages - 1 || Math.abs(p - page) <= 3).map((p) => <button key={p} onClick={() => goPage(p)} aria-current={p === page} className={`h-8 min-w-8 cursor-pointer rounded-lg px-2 text-xs font-bold ring-1 ${p === page ? "bg-navy-800 text-white ring-navy-800" : "text-slate-700 ring-slate-300"}`}>{p + 1}</button>)}
            <button onClick={() => goPage(page + 1)} disabled={page === pages - 1} aria-label="Next page" className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg ring-1 ring-slate-300 disabled:opacity-40"><ChevronRight size={16} /></button>
          </div>
        </div>
      )}
    </div>
  );
}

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
