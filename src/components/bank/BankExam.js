"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ClipboardCheck, Clock, Loader2, Play, RotateCcw } from "lucide-react";
import { BANK } from "@/lib/bank-meta";
import index from "@/data/bank-index.json";
import { useLocal } from "@/lib/useLocal";
import { Card, PageHeader, ProgressRing, inputCls } from "@/components/ui";
import QuestionCard from "@/components/learn/QuestionCard";

const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const fetchJson = (n) => fetch(`/bank/${n}.json`).then((r) => r.json());

export default function BankExam() {
  const sp = useSearchParams();
  const pre = (sp.get("topics") || "").split(",").filter(Boolean);
  const [, setQstate] = useLocal("qstate", {});
  const [phase, setPhase] = useState("setup");
  const [sel, setSel] = useState(pre.length ? pre : BANK.topics.map((t) => t.id));
  const [source, setSource] = useState(sp.get("year") ? "archive" : "topics");
  const [year, setYear] = useState(sp.get("year") || "all");
  const [count, setCount] = useState(30);
  const [level, setLevel] = useState("all");
  const [questions, setQs] = useState([]);
  const [res, setRes] = useState({});
  const [deadline, setDeadline] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(false);
  const years = Object.keys(index.archive.years).sort().reverse();

  useEffect(() => { if (phase !== "running") return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [phase]);
  useEffect(() => { if (phase === "running" && now >= deadline) submit(); }); // eslint-disable-line react-hooks/exhaustive-deps

  async function start() {
    setLoading(true);
    let pool;
    if (source === "archive") { const a = await fetchJson("archive"); pool = a.questions.filter((q) => year === "all" || String(q.year) === year); }
    else { const per = (await Promise.all(sel.map(fetchJson))).map((a) => shuffle(a.filter((q) => level === "all" || String(q.level) === level))); const take = Math.ceil(count / Math.max(1, per.length)); pool = per.flatMap((a) => a.slice(0, take)); }
    const pick = shuffle(pool).slice(0, count);
    setLoading(false);
    if (!pick.length) return;
    setQs(pick); setRes({}); setDeadline(Date.now() + pick.length * 45000); setNow(Date.now()); setPhase("running");
  }
  function submit() {
    setQstate((s) => ({ ...s, ...Object.fromEntries(questions.map((q) => [q.id, { ok: !!res[q.id]?.correct, at: Date.now() }])) }));
    setPhase("done");
  }
  const score = questions.filter((q) => res[q.id]?.correct).length;
  const left = Math.max(0, Math.round((deadline - now) / 1000));
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  if (phase === "setup") return (
    <div className="space-y-6">
      <PageHeader icon={ClipboardCheck} eyebrow="Bank & Govt ICT" title="Mock exam" subtitle="Pick topics, or a year of past questions. 45 seconds per question; every wrong answer is explained at the end." />
      <Card title="Source">
        <div className="mb-4 flex gap-2">{[["topics", "By topic"], ["archive", "By year (past questions)"]].map(([v, l]) => <button key={v} onClick={() => setSource(v)} className={`min-h-10 cursor-pointer rounded-xl px-4 text-sm font-semibold ring-1 ${source === v ? "bg-navy-800 text-white ring-navy-800" : "text-slate-700 ring-slate-300"}`}>{l}</button>)}</div>
        {source === "topics" ? (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{BANK.topics.map((t) => <label key={t.id} className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={sel.includes(t.id)} onChange={() => toggle(t.id)} /> {t.name} <span className="text-xs text-slate-500">({index.topics[t.id]?.questions || 0})</span></label>)}</div>
        ) : (
          <select aria-label="Year" className={inputCls} value={year} onChange={(e) => setYear(e.target.value)}><option value="all">All years</option>{years.map((y) => <option key={y} value={y}>{y} ({index.archive.years[y]})</option>)}</select>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <label className="text-sm font-semibold text-slate-700">Questions <select className={inputCls} value={count} onChange={(e) => setCount(+e.target.value)}>{[10, 20, 30, 50, 100].map((n) => <option key={n}>{n}</option>)}</select></label>
          {source === "topics" && <label className="text-sm font-semibold text-slate-700">Level <select className={inputCls} value={level} onChange={(e) => setLevel(e.target.value)}><option value="all">Mixed</option><option value="1">Basic</option><option value="2">Exam level</option><option value="3">Hard</option></select></label>}
        </div>
        <button onClick={start} disabled={loading || (source === "topics" && !sel.length)} className="accent-gradient mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-5 text-sm font-bold text-white disabled:opacity-50">{loading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Play size={16} aria-hidden />} Start</button>
      </Card>
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="glass glossy sticky top-2 z-10 flex items-center gap-4 rounded-2xl p-4">
        {phase === "running" ? <><Clock size={18} aria-hidden /><b className="tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</b><span className="text-sm text-slate-600">{Object.keys(res).length}/{questions.length} answered</span><button onClick={submit} className="accent-gradient ml-auto min-h-10 cursor-pointer rounded-xl px-4 text-sm font-bold text-white">Submit</button></>
          : <><ProgressRing value={score / questions.length} size={52} /><div><b className="text-lg">{score} / {questions.length}</b><div className="text-xs text-slate-600">Wrong answers are explained below</div></div><button onClick={() => setPhase("setup")} className="ml-auto inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl px-4 text-sm font-semibold ring-1 ring-slate-300"><RotateCcw size={14} aria-hidden /> New exam</button></>}
      </div>
      {questions.map((q, i) => (
        <QuestionCard key={q.id} q={q} number={i + 1} mode="exam" reveal={phase === "done"} response={res[q.id]}
          topicLabel={[q.year, q.exam].filter(Boolean).join(" · ")} onRespond={(r) => setRes((x) => ({ ...x, [q.id]: r }))} />
      ))}
      {phase === "done" && <Link href="/bank" className="block text-center text-sm font-semibold text-orange-700 underline">Back to topics</Link>}
    </div>
  );
}
