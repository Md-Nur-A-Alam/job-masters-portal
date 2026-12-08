"use client";

import { useState } from "react";
import Link from "next/link";
import { Archive, Building2, ClipboardCheck, Landmark, PenLine, Search } from "lucide-react";
import { BANK } from "@/lib/bank-meta";
import index from "@/data/bank-index.json";
import { useLocal } from "@/lib/useLocal";
import { Badge, PageHeader, ProgressRing, inputCls } from "@/components/ui";

export default function BankIndex() {
  const [q, setQ] = useState("");
  const [state] = useLocal("qstate", {});
  const done = (id) => Object.keys(state).filter((k) => k.startsWith(`bk-${id}-`) && state[k].ok).length;
  const list = BANK.topics.filter((t) => `${t.name} ${t.bn} ${t.summary}`.toLowerCase().includes(q.trim().toLowerCase()));
  const total = index.total, mastered = BANK.topics.reduce((a, t) => a + done(t.id), 0);
  const years = Object.keys(index.archive.years).sort().reverse();
  const card = "glass glossy rounded-2xl p-4";
  return (
    <div className="space-y-6">
      <PageHeader icon={Landmark} eyebrow="Bank & Govt ICT" title="Bank, BCS & government ICT preparation"
        subtitle={`Topic-wise lessons, practice with explanations for every wrong answer, mock exams by topic or year, and past questions. Built for: ${BANK.exams.join("; ")}.`} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className={card}><div className="text-2xl font-extrabold tabular-nums text-slate-900">{BANK.topics.length}</div><div className="text-xs font-semibold text-slate-600">Topics</div></div>
        <div className={card}><div className="text-2xl font-extrabold tabular-nums text-slate-900">{total}</div><div className="text-xs font-semibold text-slate-600">Practice questions</div></div>
        <div className={card}><div className="text-2xl font-extrabold tabular-nums text-slate-900">{index.archive.count}</div><div className="text-xs font-semibold text-slate-600">Past questions ({years.join(", ") || "none yet"})</div></div>
        <div className={card}><div className="text-2xl font-extrabold tabular-nums text-slate-900">{mastered}</div><div className="text-xs font-semibold text-slate-600">You mastered</div></div>
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-[220px] flex-1"><span className="sr-only">Search topics</span><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden /><input className={`${inputCls} w-full pl-9`} placeholder="Search topics…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <Link href="/bank/qbank" className="accent-gradient inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-bold text-white shadow"><ClipboardCheck size={16} aria-hidden /> MCQ question bank</Link>
        <Link href="/bank/exam" className="inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 hover:text-orange-700"><ClipboardCheck size={16} aria-hidden /> Mock exam</Link>
        <Link href="/bank/archive" className="inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 hover:text-orange-700"><Archive size={16} aria-hidden /> Past questions by year</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((t) => {
          const c = index.topics[t.id] || { questions: 0 };
          return (
            <Link key={t.id} href={`/bank/${t.id}`} className="glass glossy group flex gap-4 rounded-2xl p-5 transition hover:-translate-y-0.5">
              <ProgressRing value={done(t.id) / (c.questions || 1)} size={52} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5"><Badge tone={t.weight === 3 ? "rose" : "amber"}>{t.weight === 3 ? "High yield" : "Medium"}</Badge>{!c.lecture && <Badge>Lesson soon</Badge>}</div>
                <h2 className="mt-1.5 font-extrabold text-slate-900 group-hover:text-orange-700">{t.name}</h2>
                <p className="text-sm font-semibold text-navy-700">{t.bn}</p>
                <p className="mt-1 text-xs text-slate-600">{t.summary}</p>
                <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-slate-500"><PenLine size={12} aria-hidden /> {c.questions} questions · {done(t.id)} mastered</p>
              </div>
            </Link>
          );
        })}
      </div>
      <p className="flex items-start gap-2 rounded-2xl bg-sky-50 p-4 text-xs text-sky-900 ring-1 ring-sky-200"><Building2 size={14} className="mt-0.5 shrink-0" aria-hidden /> Coming next: {BANK.nextTracks.join(", ")}. Answers and explanations here are written for study; check anything marked "unverified" against official books before relying on it.</p>
    </div>
  );
}
