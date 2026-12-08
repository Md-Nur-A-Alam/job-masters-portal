"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Archive, ClipboardCheck, ExternalLink } from "lucide-react";
import { BANK } from "@/lib/bank-meta";
import { Badge, PageHeader, inputCls } from "@/components/ui";
import QuestionCard from "@/components/learn/QuestionCard";

export default function BankArchive() {
  const [data, setData] = useState(null);
  const [f, setF] = useState({ year: "", exam: "", topic: "" });
  const [res, setRes] = useState({});
  useEffect(() => { fetch("/bank/archive.json").then((r) => r.json()).then(setData).catch(() => setData({ questions: [], note: "Could not load." })); }, []);
  const qs = data?.questions || [];
  const uniq = (k) => [...new Set(qs.map((x) => x[k]).filter(Boolean))].sort().reverse();
  const list = useMemo(() => qs.filter((x) => (!f.year || String(x.year) === f.year) && (!f.exam || x.exam === f.exam) && (!f.topic || x.topic === f.topic)), [qs, f]);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const EXTRA = { gk: "General knowledge", math: "Mathematics", english: "English", bangla: "Bangla" };
  const topicName = (id) => BANK.topics.find((t) => t.id === id)?.name || EXTRA[id] || id;
  return (
    <div className="space-y-5">
      <PageHeader icon={Archive} eyebrow="Bank & Govt ICT" title="Past questions by year" subtitle={data?.note || "Questions reported from past bank and government ICT recruitment tests, with answers and explanations written for study. Each links to its source."}>
        <Link href={`/bank/exam?year=${f.year || "all"}`} className="accent-gradient inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-bold text-white"><ClipboardCheck size={16} aria-hidden /> Exam on these</Link>
      </PageHeader>
      <div className="flex flex-wrap gap-2">
        <select aria-label="Year" className={inputCls} value={f.year} onChange={set("year")}><option value="">All years</option>{uniq("year").map((o) => <option key={o}>{o}</option>)}</select>
        <select aria-label="Exam" className={inputCls} value={f.exam} onChange={set("exam")}><option value="">All exams</option>{uniq("exam").map((o) => <option key={o}>{o}</option>)}</select>
        <select aria-label="Topic" className={inputCls} value={f.topic} onChange={set("topic")}><option value="">All topics</option>{uniq("topic").map((o) => <option key={o} value={o}>{topicName(o)}</option>)}</select>
        <Badge>{list.length} questions</Badge>
      </div>
      <div className="mx-auto max-w-3xl space-y-4">
        {list.map((q, i) => (
          <div key={q.id}>
            <QuestionCard q={q} number={i + 1} mode="practice" response={res[q.id]} topicLabel={`${q.year} · ${q.exam} · ${topicName(q.topic)}`} onRespond={(r) => setRes((x) => ({ ...x, [q.id]: r }))} />
            {q.source?.url && <a href={q.source.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 pl-2 text-xs text-orange-700 underline"><ExternalLink size={11} aria-hidden /> {q.source.name}</a>}
          </div>
        ))}
        {data && !list.length && <p className="glass rounded-2xl p-8 text-center text-sm text-slate-600">No questions match.</p>}
      </div>
    </div>
  );
}
