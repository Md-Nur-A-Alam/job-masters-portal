"use client";

import { useMemo, useState } from "react";
import data from "@/data/topic-list.json";
import { useLang } from "./LangProvider";
import { Badge, Card, Kpi, PageHeader } from "./ui";
import { useLocal } from "@/lib/useLocal";

const PRIO = { 1: ["Must", "rose"], 2: ["Should", "amber"], 3: ["Good to know", "slate"] };
const KIND = { t: ["Theory", "slate"], m: ["Math", "indigo"], c: ["Code", "emerald"], d: ["Diagram", "sky"], v: ["Viva", "amber"] };
const SRC = { N: ["Your list", "rose"], S: ["Syllabus", "sky"] };
const totalWeight = data.subjects.reduce((a, s) => a + s.weight, 0);
const key = (s, t) => `${s.id}/${t.t}`;

export default function Topics() {
  const { t } = useLang();
  const [done, setDone] = useLocal("topic-list", {});
  const [q, setQ] = useState("");
  const [subj, setSubj] = useState("all");
  const [prio, setPrio] = useState("all");
  const [src, setSrc] = useState("all");
  const [kind, setKind] = useState("all");
  const [hideDone, setHideDone] = useState(false);
  const [open, setOpen] = useState({});

  const all = data.subjects.flatMap((s) => s.topics.map((tp) => ({ s, tp })));
  const doneCount = all.filter(({ s, tp }) => done[key(s, tp)]).length;
  const must = all.filter(({ tp }) => tp.p === 1);
  const mustDone = must.filter(({ s, tp }) => done[key(s, tp)]).length;

  // Decision helper: which subject gives the most marks per remaining must-topic.
  const ranking = useMemo(
    () =>
      data.subjects
        .filter((s) => s.weight > 0)
        .map((s) => {
          const m = s.topics.filter((tp) => tp.p === 1);
          const left = m.filter((tp) => !done[key(s, tp)]).length;
          const pct = Math.round((s.weight / totalWeight) * 100);
          return { s, left, total: m.length, pct, score: (s.weight * left) / Math.max(m.length, 1) };
        })
        .sort((a, b) => b.score - a.score),
    [done]
  );
  // Round-robin over subjects in priority order; within a subject, topics from your own list come first.
  const nextUp = useMemo(() => {
    const queues = ranking.map(({ s }) =>
      s.topics
        .filter((tp) => tp.p === 1 && !done[key(s, tp)])
        .sort((a, b) => b.s.includes("N") - a.s.includes("N"))
        .map((tp) => ({ s, tp }))
    );
    const out = [];
    for (let i = 0; out.length < 8 && queues.some((q) => q.length > i); i++)
      queues.forEach((q) => q[i] && out.length < 8 && out.push(q[i]));
    return out;
  }, [ranking, done]);

  const needle = q.trim().toLowerCase();
  const visible = (s, tp) =>
    (prio === "all" || tp.p === +prio) &&
    (src === "all" || tp.s.includes(src)) &&
    (kind === "all" || tp.k.includes(kind)) &&
    (!hideDone || !done[key(s, tp)]) &&
    (!needle || `${s.name} ${tp.t} ${tp.a.join(" ")}`.toLowerCase().includes(needle));

  const input = "rounded-lg border border-slate-300 px-2 py-1";

  return (
    <div className="space-y-6">
      <PageHeader title={t("topics")} subtitle={data.sourceNote}>
        <button onClick={() => window.print()} className="rounded-lg bg-white px-3 py-1.5 text-sm ring-1 ring-slate-300 hover:bg-slate-100 print:hidden">Print / save as PDF</button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label="Topics" value={all.length} sub={`${data.subjects.length} subjects`} />
        <Kpi label="Must-know done" value={`${mustDone}/${must.length}`} tone="rose" sub={`${Math.round((mustDone / must.length) * 100)}%`} />
        <Kpi label="All done" value={`${doneCount}/${all.length}`} tone="emerald" sub={`${Math.round((doneCount / all.length) * 100)}%`} />
        <Kpi label="From your own list" value={all.filter(({ tp }) => tp.s.includes("N")).length} tone="amber" sub="SPL, OOP, OS, viva" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2 print:hidden">
        <Card title="Decision helper: study these next">
          <p className="mb-2 text-xs text-slate-500">One unfinished must-know topic from each high-mark subject in turn; topics from your own list come first within a subject.</p>
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            {nextUp.map(({ s, tp }) => (
              <li key={key(s, tp)}>
                <b>{tp.t}</b> <span className="text-slate-500">· {s.name}</span>
              </li>
            ))}
            {!nextUp.length && <li className="list-none text-emerald-700">All must-know topics are done. Move on to “Should”.</li>}
          </ol>
        </Card>
        <Card title="Subject priority (share of a typical written test)">
          <ul className="space-y-1.5 text-sm">
            {ranking.map(({ s, left, total, pct }) => (
              <li key={s.id} className="flex items-center gap-2">
                <button className="w-52 shrink-0 truncate text-left hover:underline" onClick={() => setSubj(s.id)}>{s.name}</button>
                <div className="h-2 flex-1 rounded bg-slate-100"><div className="h-2 rounded bg-indigo-500" style={{ width: `${pct * 5}%` }} /></div>
                <span className="w-10 text-right text-xs text-slate-500">~{pct}%</span>
                <span className="w-16 text-right text-xs">{total - left}/{total} must</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-slate-500">Shares are our estimate from common private-university test patterns, not an official split.</p>
        </Card>
      </div>

      <Card className="print:hidden">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <input className={input} placeholder={`${t("search")}…`} value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={input} value={subj} onChange={(e) => setSubj(e.target.value)}>
            <option value="all">All subjects</option>
            {data.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select className={input} value={prio} onChange={(e) => setPrio(e.target.value)}>
            <option value="all">Any priority</option>
            {Object.entries(PRIO).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <select className={input} value={src} onChange={(e) => setSrc(e.target.value)}>
            <option value="all">Any source</option>
            {Object.entries(SRC).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <select className={input} value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="all">Any type</option>
            {Object.entries(KIND).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <label className="flex items-center gap-1"><input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} />Hide done</label>
          <button className="ml-auto text-xs text-rose-700 hover:underline" onClick={() => confirm("Clear all ticks on this list?") && setDone({})}>{t("reset")}</button>
        </div>
      </Card>

      {data.subjects.filter((s) => subj === "all" || s.id === subj).map((s) => {
        const topics = s.topics.filter((tp) => visible(s, tp));
        if (!topics.length) return null;
        const sDone = s.topics.filter((tp) => done[key(s, tp)]).length;
        return (
          <Card key={s.id} title={`${s.name} · ${s.code}`} action={<Badge tone="indigo">{sDone}/{s.topics.length} done</Badge>}>
            <p className="mb-2 text-xs text-slate-500">{s.why}</p>
            <div className="mb-3 h-2 rounded bg-slate-100"><div className="h-2 rounded bg-emerald-500" style={{ width: `${(sDone / s.topics.length) * 100}%` }} /></div>
            <ul className="divide-y divide-slate-100">
              {topics.map((tp) => {
                const k = key(s, tp);
                const isOpen = open[k] ?? true;
                return (
                  <li key={k} className={`py-2 ${done[k] ? "opacity-60" : ""}`}>
                    <div className="flex flex-wrap items-start gap-2">
                      <input type="checkbox" className="mt-1" checked={!!done[k]} onChange={(e) => setDone((d) => ({ ...d, [k]: e.target.checked }))} />
                      <button className="text-left font-medium" onClick={() => setOpen((o) => ({ ...o, [k]: !isOpen }))}>{tp.t}</button>
                      <Badge tone={PRIO[tp.p][1]}>{PRIO[tp.p][0]}</Badge>
                      {tp.k.map((x) => <Badge key={x} tone={KIND[x][1]}>{KIND[x][0]}</Badge>)}
                      {tp.s.map((x) => <Badge key={x} tone={SRC[x][1]}>{SRC[x][0]}</Badge>)}
                    </div>
                    {isOpen && <p className="mt-1 pl-6 text-sm text-slate-600">{tp.a.join(" · ")}</p>}
                  </li>
                );
              })}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}
