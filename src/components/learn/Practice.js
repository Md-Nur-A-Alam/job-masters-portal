"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, RotateCcw, Shuffle } from "lucide-react";
import { useLocal } from "@/lib/useLocal";
import { QTYPE } from "@/lib/learn-meta";
import { ProgressRing } from "@/components/ui";
import QuestionCard, { autoMarked } from "./QuestionCard";

// Practice one topic: filter by type and status, one question at a time, results saved per question.
export default function Practice({ questions, title, backHref }) {
  const [state, setState] = useLocal("qstate", {}); // id -> { ok, at }
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [order, setOrder] = useState(null);
  const [i, setI] = useState(0);
  const [responses, setResponses] = useState({});

  const list = useMemo(() => {
    let l = questions.filter((q) => (type === "all" || q.type === type) && (status === "all" || (status === "todo" ? state[q.id]?.ok !== true : state[q.id]?.ok === false)));
    if (order) l = [...l].sort((a, b) => (order[a.id] ?? 0) - (order[b.id] ?? 0));
    return l;
  }, [questions, type, status, state, order]);
  const q = list[Math.min(i, list.length - 1)];
  const mastered = questions.filter((x) => state[x.id]?.ok).length;
  const types = [...new Set(questions.map((x) => x.type))];
  const record = (id, ok) => setState((s) => ({ ...s, [id]: { ok, at: Date.now() } }));
  const chip = (on) => `min-h-9 cursor-pointer rounded-xl px-3 text-xs font-semibold ring-1 transition ${on ? "bg-navy-800 text-white ring-navy-800" : "bg-surface/60 text-slate-600 ring-slate-200 hover:ring-orange-300"}`;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-orange-700"><ArrowLeft size={15} aria-hidden /> Back to the lecture</Link>
      <div className="glass glossy flex flex-wrap items-center gap-4 rounded-3xl p-5">
        <ProgressRing value={mastered / (questions.length || 1)} size={56} />
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold uppercase tracking-widest text-orange-600">Practice</div>
          <h1 className="text-xl font-extrabold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-600">{mastered} of {questions.length} questions mastered</p>
        </div>
        <button onClick={() => { setOrder(Object.fromEntries(questions.map((x) => [x.id, Math.random()]))); setI(0); }} className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 hover:text-orange-700"><Shuffle size={15} aria-hidden /> Shuffle</button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button className={chip(type === "all")} onClick={() => { setType("all"); setI(0); }}>All types</button>
        {types.map((x) => <button key={x} className={chip(type === x)} onClick={() => { setType(x); setI(0); }}>{QTYPE[x]?.label || x} · {questions.filter((y) => y.type === x).length}</button>)}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {[["all", "Everything"], ["todo", "Not mastered yet"], ["wrong", "My mistakes"]].map(([v, l]) => <button key={v} className={chip(status === v)} onClick={() => { setStatus(v); setI(0); }}>{l}</button>)}
        <button onClick={() => confirm("Forget your results for this topic's questions?") && setState((s) => Object.fromEntries(Object.entries(s).filter(([k]) => !questions.some((x) => x.id === k))))} className="ml-auto inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"><RotateCcw size={13} aria-hidden /> Reset</button>
      </div>

      {q ? (
        <>
          <QuestionCard key={q.id} q={q} number={Math.min(i, list.length - 1) + 1} mode="practice" response={responses[q.id]}
            onRespond={(r) => { setResponses((x) => ({ ...x, [q.id]: r })); if (autoMarked(q) && r.choice != null) record(q.id, r.correct); }}
            onMark={(ok) => { setResponses((x) => ({ ...x, [q.id]: { ...x[q.id], self: ok } })); record(q.id, ok); }} />
          <div className="flex items-center justify-between">
            <button disabled={i === 0} onClick={() => setI((x) => x - 1)} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 disabled:opacity-40"><ArrowLeft size={16} aria-hidden /> Previous</button>
            <span className="text-sm font-semibold tabular-nums text-slate-600">{Math.min(i, list.length - 1) + 1} / {list.length}</span>
            <button disabled={i >= list.length - 1} onClick={() => setI((x) => x + 1)} className="accent-gradient inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-bold text-white disabled:opacity-40">Next <ArrowRight size={16} aria-hidden /></button>
          </div>
        </>
      ) : (
        <p className="glass rounded-2xl p-8 text-center text-sm text-slate-600">{status === "wrong" ? "No mistakes recorded. Well done." : status === "todo" ? "Everything here is mastered." : "No questions of this type."}</p>
      )}
    </div>
  );
}
