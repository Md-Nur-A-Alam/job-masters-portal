"use client";

import Link from "next/link";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CheckCircle2, ClipboardCheck, Flame, Landmark, ListChecks, Target } from "lucide-react";
import { BANK } from "@/lib/bank-meta";
import index from "@/data/bank-index.json";
import { useLocal } from "@/lib/useLocal";
import { dayKey } from "@/lib/qlog";
import { useToday } from "@/lib/dates";
import { Card, Kpi } from "@/components/ui";

const topicOf = (id) => (id.startsWith("ar-") ? "archive" : id.replace(/^bk-/, "").replace(/-\d+$/, ""));

export default function BankProgress() {
  const [qstate] = useLocal("qstate", {});
  const [qlog] = useLocal("qlog", {});
  const today = useToday(); // null on the server, so no unstable Date during prerender

  const ids = Object.keys(qstate);
  const solved = ids.filter((i) => qstate[i].ok).length;
  const per = {};
  ids.forEach((i) => { const t = topicOf(i); per[t] = per[t] || { s: 0, t: 0 }; per[t].t++; if (qstate[i].ok) per[t].s++; });
  const rows = [...BANK.topics.map((t) => ({ id: t.id, name: t.name, total: index.topics[t.id]?.questions || 0 })), { id: "archive", name: "Past questions", total: index.archive.count }]
    .map((r) => ({ ...r, s: per[r.id]?.s || 0, t: per[r.id]?.t || 0 }));

  const days = !today ? [] : Array.from({ length: 14 }, (_, k) => { const d = new Date(today); d.setDate(d.getDate() - (13 - k)); const key = dayKey(d); return { key, label: `${d.getDate()}/${d.getMonth() + 1}`, attempts: qlog[key]?.a || 0, correct: qlog[key]?.c || 0 }; });
  const totA = Object.values(qlog).reduce((n, x) => n + x.a, 0), totC = Object.values(qlog).reduce((n, x) => n + x.c, 0);
  let streak = 0; for (let k = 0; today && k < 365; k++) { const d = new Date(today); d.setDate(d.getDate() - k); if (qlog[dayKey(d)]?.a) streak++; else if (k > 0) break; }
  const acc = totA ? Math.round((totC / totA) * 100) : 0;
  const weak = rows.filter((r) => r.t >= 3).map((r) => ({ ...r, rate: r.s / r.t })).sort((a, b) => a.rate - b.rate).slice(0, 3);

  return (
    <section className="space-y-3" aria-label="Bank & Govt ICT progress">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900"><Landmark size={20} aria-hidden /> Bank & Govt ICT progress</h2>
        <div className="ml-auto flex gap-2">
          <Link href="/bank/qbank" className="accent-gradient inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-bold text-white"><ListChecks size={15} aria-hidden /> Practice</Link>
          <Link href="/bank/exam" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-bold text-navy-800 ring-1 ring-slate-300"><ClipboardCheck size={15} aria-hidden /> Mock exam</Link>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi icon={CheckCircle2} label="Solved" value={solved.toLocaleString()} tone="emerald" sub={`of ${index.total.toLocaleString()} + ${index.archive.count} past`} />
        <Kpi icon={Target} label="Accuracy" value={`${acc}%`} tone="indigo" sub={`${totC.toLocaleString()} / ${totA.toLocaleString()} answers`} />
        <Kpi icon={ListChecks} label="To retry" value={(ids.length - solved).toLocaleString()} tone="rose" sub="wrong answers rotate back" />
        <Kpi icon={Flame} label="Day streak" value={streak} tone="amber" sub={streak ? "keep going" : "practise today"} />
      </div>
      <div className="grid gap-3 lg:grid-cols-5">
        <Card title="Practice, last 14 days" className="lg:col-span-3">
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={days} margin={{ left: -18, right: 8, top: 6 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={1} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="attempts" name="Answered" stroke="#2563eb" fill="#2563eb" fillOpacity={0.15} />
                <Area type="monotone" dataKey="correct" name="Correct" stroke="#16a34a" fill="#16a34a" fillOpacity={0.25} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {!totA && <p className="text-xs text-slate-500">No practice yet. Answer a few questions and your graph appears here.</p>}
        </Card>
        <Card title="Topic progress" className="lg:col-span-2">
          <ul className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
            {rows.map((r) => (
              <li key={r.id} className="text-xs">
                <div className="flex justify-between gap-2"><span className="truncate font-semibold text-slate-700">{r.name}</span><span className="tabular-nums text-slate-500">{r.s}/{r.total.toLocaleString()}</span></div>
                <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, (r.s / Math.max(1, r.total)) * 100)}%` }} /></div>
              </li>
            ))}
          </ul>
          {!!weak.length && <p className="mt-2 text-xs text-slate-600"><b>Needs work:</b> {weak.map((w) => `${w.name} (${Math.round(w.rate * 100)}%)`).join(", ")}</p>}
        </Card>
      </div>
    </section>
  );
}
