"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BarChart3, Check, ChevronLeft, ChevronRight, Clock, Flag, Lightbulb, Loader2, MinusCircle, RotateCcw, Tag, X, XCircle, CheckCircle2 } from "lucide-react";
import { BANK } from "@/lib/bank-meta";
import index from "@/data/bank-index.json";
import { useLocal } from "@/lib/useLocal";
import Md from "@/components/Md";
import { ProgressRing, inputCls } from "@/components/ui";

const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const fetchJson = (n) => fetch(`/bank/${n}.json`).then((r) => r.json());
const LV = { 1: "Basic", 2: "Exam level", 3: "Hard" };
const fmt = (s) => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function QBank() {
  const sp = useSearchParams();
  const [, setQstate] = useLocal("qstate", {});
  const [src, setSrc] = useState(sp.get("topic") || "all"); // all | archive | topic id
  const [level, setLevel] = useState("all");
  const [count, setCount] = useState(25);
  const [mode, setMode] = useState("practice"); // practice | exam
  const [qs, setQs] = useState([]);
  const [res, setRes] = useState({}); // id -> {choice, correct}
  const [marked, setMarked] = useState({});
  const [cur, setCur] = useState(0);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [startAt, setStartAt] = useState(Date.now());
  const [now, setNow] = useState(Date.now());
  const [endAt, setEndAt] = useState(null);
  const [navOpen, setNavOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    let pool;
    const ok = (q) => (q.type ? q.type === "mcq" : true) && (level === "all" || String(q.level) === level);
    let picked;
    if (src === "all") { // even spread over topics so large generated topics do not dominate
      const per = await Promise.all(BANK.topics.map(async (t) => shuffle((await fetchJson(t.id)).filter(ok))));
      const take = Math.ceil(count / per.length);
      picked = shuffle(per.flatMap((a) => a.slice(0, take))).slice(0, count);
    } else {
      pool = src === "archive" ? (await fetchJson("archive")).questions : await fetchJson(src);
      picked = shuffle(pool.filter(ok)).slice(0, count);
    }
    setQs(picked); setRes({}); setMarked({}); setCur(0); setDone(false);
    setStartAt(Date.now()); setNow(Date.now()); setEndAt(null); setLoading(false);
  }, [src, level, count]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const clock = done && endAt ? endAt : now;
  const elapsed = Math.floor((clock - startAt) / 1000);
  const total = qs.length * 45;
  const left = Math.max(0, total - elapsed);
  const exam = mode === "exam";
  useEffect(() => { if (exam && qs.length && !done && left === 0) submit(); }); // eslint-disable-line react-hooks/exhaustive-deps

  const q = qs[cur];
  const answered = Object.keys(res).length;
  const correct = qs.filter((x) => res[x.id]?.correct).length;
  const wrong = qs.filter((x) => res[x.id] && !res[x.id].correct).length;
  const skipped = qs.length - answered;
  const reveal = !exam || done;
  const accuracy = answered ? correct / answered : 0;

  function submit() {
    setQstate((s) => ({ ...s, ...Object.fromEntries(qs.map((x) => [x.id, { ok: !!res[x.id]?.correct, at: Date.now() }])) }));
    setEndAt(Date.now()); setDone(true);
  }
  function pick(i) {
    if (!q || (res[q.id] && !exam) || done) return;
    setRes((r) => ({ ...r, [q.id]: { choice: i, correct: i === q.answer } }));
    if (!exam) setQstate((s) => ({ ...s, [q.id]: { ok: i === q.answer, at: Date.now() } }));
  }
  const go = (d) => setCur((c) => Math.min(qs.length - 1, Math.max(0, c + d)));

  useEffect(() => {
    const h = (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === "arrowright") go(1); else if (k === "arrowleft") go(-1);
      else if ("abcd1234".includes(k) && k.length === 1) pick("abcd".includes(k) ? "abcd".indexOf(k) : +k - 1);
    };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  });

  const topicName = q?.topic ? (BANK.topics.find((t) => t.id === q.topic)?.name || q.topic) : src === "archive" ? "Past questions" : src === "all" ? "Mixed" : BANK.topics.find((t) => t.id === src)?.name;
  const topicItem = BANK.topics.find((t) => t.id === (q?.topic || src));
  const stateOf = (x) => { const r = res[x.id]; if (!r) return "idle"; if (exam && !done) return "answered"; return r.correct ? "ok" : "bad"; };
  const cell = { idle: "bg-surface/80 text-slate-700 ring-slate-200 hover:ring-orange-300", answered: "bg-navy-100 text-navy-900 ring-navy-300", ok: "bg-emerald-100 text-emerald-900 ring-emerald-300", bad: "bg-rose-100 text-rose-900 ring-rose-300" };

  const Nav = (
    <div className="glass rounded-2xl p-3">
      <h2 className="mb-2 text-sm font-extrabold text-slate-900">Questions <span className="text-slate-500">· প্রশ্ন</span></h2>
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 lg:grid-cols-6 xl:grid-cols-6">
        {qs.map((x, i) => (
          <button key={x.id} onClick={() => { setCur(i); setNavOpen(false); }} aria-label={`Question ${i + 1}`} aria-current={i === cur}
            className={`relative grid h-8 cursor-pointer place-items-center rounded-lg text-xs font-bold ring-1 transition ${i === cur ? "bg-navy-800 text-white ring-navy-800" : cell[stateOf(x)]}`}>
            {i + 1}
            {marked[x.id] && <Flag size={10} className="absolute right-1 top-1 text-orange-600" aria-label="Marked" />}
          </button>
        ))}
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-slate-700">
        <li className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-600" aria-hidden /> Correct</li>
        <li className="flex items-center gap-1.5"><XCircle size={14} className="text-rose-600" aria-hidden /> Wrong</li>
        <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-navy-800" aria-hidden /> Current</li>
        <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-slate-200" aria-hidden /> Not attempted</li>
      </ul>
      <div className="mt-2 border-t border-slate-200 pt-2">
        <div className="flex justify-between text-sm font-bold text-slate-900"><span>Progress</span><span className="tabular-nums">{answered} / {qs.length}</span></div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${qs.length ? (answered / qs.length) * 100 : 0}%` }} /></div>
        <div className="mt-2 grid grid-cols-3 gap-1.5 text-center text-[11px]">
          <div className="rounded-xl bg-emerald-50 p-1.5 ring-1 ring-emerald-200"><b className="block text-base tabular-nums text-emerald-800">{exam && !done ? answered : correct}</b>{exam && !done ? "Answered" : "Correct"}</div>
          <div className="rounded-xl bg-rose-50 p-1.5 ring-1 ring-rose-200"><b className="block text-base tabular-nums text-rose-800">{exam && !done ? "–" : wrong}</b>Wrong</div>
          <div className="rounded-xl bg-slate-100 p-1.5 ring-1 ring-slate-200"><b className="block text-base tabular-nums text-slate-700">{skipped}</b>Skipped</div>
        </div>
      </div>
      {q && <button onClick={() => setMarked((m) => ({ ...m, [q.id]: !m[q.id] }))} aria-pressed={!!marked[q.id]}
        className="mt-2 inline-flex min-h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy-800 text-xs font-bold text-white"><Flag size={16} aria-hidden /> {marked[q.id] ? "Unmark review" : "Mark for Review"}</button>}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <header className="glass glossy flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl px-3 py-2">
        <div className="min-w-0">
          <h1 className="text-base font-extrabold leading-tight text-slate-900">MCQ Question Bank</h1>
          <p className="truncate text-xs text-slate-600">Bank & Govt ICT · {topicName || "Mixed"}{q?.year ? ` · ${q.year}` : ""}</p>
        </div>
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1" role="group" aria-label="Mode">
          {[["practice", "Practice"], ["exam", "Exam"]].map(([v, l]) => (
            <button key={v} onClick={() => { setMode(v); load(); }} aria-pressed={mode === v} className={`min-h-8 cursor-pointer rounded-lg px-3 text-sm font-bold ${mode === v ? "accent-gradient text-white shadow" : "text-slate-700"}`}>{l}</button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2 text-slate-900" aria-live="off">
          <Clock size={18} aria-hidden /><b className="text-lg tabular-nums">{fmt(exam ? left : elapsed)}</b>
        </div>
        <div className="flex w-full flex-wrap items-center gap-1.5 lg:w-auto">
          <select aria-label="Source" className={inputCls} value={src} onChange={(e) => setSrc(e.target.value)}>
            <option value="all">All topics (mixed)</option><option value="archive">Past questions ({index.archive.count})</option>
            {BANK.topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <select aria-label="Level" className={inputCls} value={level} onChange={(e) => setLevel(e.target.value)}><option value="all">Any level</option><option value="1">Basic</option><option value="2">Exam level</option><option value="3">Hard</option></select>
          <select aria-label="Count" className={inputCls} value={count} onChange={(e) => setCount(+e.target.value)}>{[10, 25, 50, 100].map((n) => <option key={n} value={n}>{n} Qs</option>)}</select>
        </div>
      </header>

      {loading ? <div className="glass grid h-72 place-items-center rounded-2xl"><Loader2 className="animate-spin" aria-label="Loading" /></div>
        : !q ? <div className="glass rounded-2xl p-8 text-center text-slate-700">No questions match this filter. Try another level or source.</div> : (
        <div className="grid gap-3 lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)_14.5rem]">
          {/* Navigator: collapsible on small screens */}
          <aside className="lg:order-1">
            <button onClick={() => setNavOpen((o) => !o)} aria-expanded={navOpen} className="glass mb-2 flex min-h-10 w-full cursor-pointer items-center justify-between rounded-xl px-4 text-sm font-bold lg:hidden">
              <span>Question {cur + 1} of {qs.length}</span><span className="text-xs text-slate-600">{navOpen ? "Hide" : "Show"} navigator</span>
            </button>
            <div className={`${navOpen ? "block" : "hidden"} lg:block`}>{Nav}</div>
          </aside>

          {/* Question */}
          <section className="min-w-0 space-y-2 lg:order-2" aria-label="Question">
            <article className="glass rounded-2xl">
              <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2">
                <button onClick={() => go(-1)} disabled={cur === 0} aria-label="Previous question" className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg ring-1 ring-slate-300 disabled:opacity-40"><ChevronLeft size={18} /></button>
                <b className="text-sm text-slate-900">Question {cur + 1} of {qs.length}</b>
                <button onClick={() => go(1)} disabled={cur === qs.length - 1} aria-label="Next question" className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg ring-1 ring-slate-300 disabled:opacity-40"><ChevronRight size={18} /></button>
                <span className="ml-auto rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">{LV[q.level] || "Basic"} · 1 Mark</span>
              </div>
              <div className="p-3 sm:p-4">
                {(q.year || q.exam) && <div className="mb-2 text-xs text-slate-500">{[q.year, q.exam].filter(Boolean).join(" · ")}</div>}
                <Md className="prose-lecture text-base font-semibold">{q.q}</Md>
                <ul className={`mt-3 grid gap-2 ${q.options.every((o) => String(o).length <= 42) ? "sm:grid-cols-2" : ""}`}>
                  {q.options.map((o, i) => {
                    const r = res[q.id]; const isPick = r?.choice === i; const isRight = i === q.answer;
                    const st = reveal && r ? (isRight ? "right" : isPick ? "wrong" : "idle") : reveal && done ? (isRight ? "right" : "idle") : isPick ? "picked" : "idle";
                    const cls = { right: "bg-emerald-50 ring-emerald-500 text-emerald-950", wrong: "bg-rose-50 ring-rose-400 text-rose-950", picked: "bg-navy-50 ring-navy-500 text-navy-900", idle: "bg-surface/70 ring-slate-200 text-slate-800 hover:ring-orange-300" }[st];
                    const badge = { right: "bg-emerald-600 text-white", wrong: "bg-rose-600 text-white", picked: "bg-navy-800 text-white", idle: "bg-slate-200 text-slate-700" }[st];
                    return (
                      <li key={i}>
                        <button onClick={() => pick(i)} disabled={done || (!exam && !!r)} aria-pressed={isPick}
                          className={`flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left ring-1 transition disabled:cursor-default ${cls}`}>
                          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold ${badge}`}>{st === "right" ? <Check size={16} aria-label="Correct" /> : st === "wrong" ? <X size={16} aria-label="Wrong" /> : String.fromCharCode(65 + i)}</span>
                          <span className="min-w-0 flex-1 text-[0.95rem]"><Md className="prose-lecture [&>*]:m-0">{String(o)}</Md></span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {reveal && res[q.id] && (
                  <div role="status" className={`mt-3 rounded-xl p-3 ring-1 ${res[q.id].correct ? "bg-emerald-50 ring-emerald-300" : "bg-rose-50 ring-rose-300"}`}>
                    <div className="flex items-center gap-2 text-base font-extrabold">
                      {res[q.id].correct ? <><CheckCircle2 className="text-emerald-600" aria-hidden /> <span className="text-emerald-800">Correct! সঠিক উত্তর</span></> : <><XCircle className="text-rose-600" aria-hidden /> <span className="text-rose-800">Incorrect! ভুল উত্তর</span></>}
                    </div>
                    {!res[q.id].correct && <p className="mt-1 text-sm text-slate-800">আপনার উত্তর / You chose: <b>{String.fromCharCode(65 + res[q.id].choice)}</b> ({String(q.options[res[q.id].choice])})</p>}
                    <p className="mt-1 text-sm font-semibold text-slate-900">সঠিক উত্তর / Correct: <span className="rounded-lg bg-emerald-200/70 px-2 py-0.5">{String.fromCharCode(65 + q.answer)}. {String(q.options[q.answer])}</span></p>
                    {q.explain && <div className="mt-2 flex gap-2"><Lightbulb size={18} className="mt-0.5 shrink-0 text-amber-600" aria-hidden /><div><b className="text-sm">ব্যাখ্যা / Explanation</b><Md className="prose-lecture text-sm">{q.explain}</Md></div></div>}
                  </div>
                )}
                {done && !res[q.id] && <p className="mt-4 rounded-xl bg-slate-100 p-3 text-sm text-slate-700">Skipped. Correct answer: <b>{String.fromCharCode(65 + q.answer)}. {String(q.options[q.answer])}</b></p>}
              </div>
            </article>

            <div className="flex flex-wrap items-center gap-2">
              <button onClick={load} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-surface px-4 text-sm font-bold text-navy-800 ring-2 ring-navy-600"><RotateCcw size={16} aria-hidden /> Reset</button>
              {exam && !done && <button onClick={submit} className="min-h-10 cursor-pointer rounded-xl px-4 text-sm font-bold text-orange-800 ring-2 ring-orange-400">Submit exam</button>}
              <button onClick={() => go(1)} disabled={cur === qs.length - 1} className="accent-gradient ml-auto inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-5 text-sm font-bold text-white disabled:opacity-40">Next Question <ChevronRight size={16} aria-hidden /></button>
            </div>
            <p className="hidden text-xs text-slate-500 lg:block">Shortcuts: A–D or 1–4 to answer, ← → to move.</p>
          </section>

          {/* Stats */}
          <aside className="grid gap-3 sm:grid-cols-3 lg:order-3 lg:col-span-2 xl:col-span-1 xl:col-start-3 xl:grid-cols-1">
            <div className="glass rounded-2xl p-3">
              <h2 className="mb-2 flex items-center gap-2 text-sm font-extrabold text-slate-900"><BarChart3 size={16} aria-hidden /> Quick Stats</h2>
              <div className="flex items-center gap-4 xl:flex-col">
                <ProgressRing value={accuracy} size={84} stroke={8} label={`Accuracy ${Math.round(accuracy * 100)}%`} />
                <div className="text-sm text-slate-700 xl:text-center"><b className="text-slate-900">Overall Accuracy</b><div className="text-xs">{exam && !done ? "Shown after submit" : `${correct} of ${answered} answered`}</div></div>
              </div>
              {done && <div className="mt-3 rounded-xl bg-navy-50 p-3 text-center text-sm font-bold text-navy-900">Final score: {correct} / {qs.length}</div>}
            </div>
            <div className="glass rounded-2xl p-3">
              <h2 className="mb-1.5 flex items-center gap-2 text-sm font-extrabold text-slate-900"><Tag size={16} aria-hidden /> Current Topic</h2>
              <span className="inline-block rounded-full bg-sky-100 px-3 py-1 text-sm font-bold text-sky-900">{topicName || "Mixed"}</span>
              {topicItem && <Link href={`/bank/${topicItem.id}`} className="mt-2 block text-xs font-semibold text-orange-700 underline">Read the lesson · লেকচার পড়ুন</Link>}
            </div>
            <div className="glass rounded-2xl bg-sky-50/60 p-3">
              <h2 className="mb-1 flex items-center gap-2 text-sm font-extrabold text-slate-900"><Lightbulb size={16} className="text-amber-600" aria-hidden /> Tips</h2>
              <p className="text-xs text-slate-700">{topicItem?.summary || "Read every option before choosing. After a wrong answer, read the explanation, then re-try the question later."}</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
