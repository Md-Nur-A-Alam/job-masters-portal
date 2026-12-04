"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpenText, CheckCircle2, ClipboardCheck, FileText, MonitorPlay, PenLine, Search, X } from "lucide-react";
import topicList from "@/data/topic-list.json";
import index from "@/data/content-index.json";
import { slug } from "@/lib/slug";
import { IMPORTANCE } from "@/lib/learn-meta";
import { useLocal } from "@/lib/useLocal";
import { Badge, PageHeader, Segmented, inputCls } from "@/components/ui";

const SHOW = {
  all: ["All topics", () => true],
  lecture: ["Lectures ready", (c) => c?.lecture],
  slides: ["Slide decks", (c) => c?.slides],
  questions: ["Has questions", (c) => c?.questions > 0],
  mastered: ["You mastered", (c, m) => m > 0],
  todo: ["Being written", (c) => !c?.lecture],
};

export default function LearnIndex() {
  const [q, setQ] = useState("");
  const [show, setShow] = useState("all");
  const [subj, setSubj] = useState("all");
  const [prio, setPrio] = useState("all");
  const [state] = useLocal("qstate", {});
  const entries = Object.values(index);
  const ready = entries.filter((e) => e.lecture).length;
  const totalQ = entries.reduce((a, e) => a + e.questions, 0);
  const totalTopics = topicList.subjects.reduce((a, s) => a + s.topics.length, 0);
  const mastered = Object.values(state).filter((x) => x.ok).length;
  const masteredIn = (c) => (c?.ids || []).filter((id) => state[id]?.ok).length;
  const needle = q.trim().toLowerCase();
  const filtered = show !== "all" || subj !== "all" || prio !== "all" || needle;
  const toggle = (v) => setShow((x) => (x === v ? "all" : v));
  const reset = () => { setShow("all"); setSubj("all"); setPrio("all"); setQ(""); };
  const match = (s, t, c) =>
    (subj === "all" || s.id === subj) && (prio === "all" || String(t.p) === prio) &&
    SHOW[show][1](c, masteredIn(c)) &&
    (!needle || `${s.name} ${s.code} ${t.t} ${(t.a || []).join(" ")}`.toLowerCase().includes(needle));
  const shown = topicList.subjects.reduce((a, s) => a + s.topics.filter((t) => match(s, t, index[`${s.id}/${slug(t.t)}`])).length, 0);

  return (
    <div className="space-y-6">
      <PageHeader icon={BookOpenText} eyebrow="Learn" title="Lectures, slides & practice"
        subtitle="Every topic of the syllabus-mapped list gets an in-depth lecture (save as PDF), a web slide deck for your demo class, and a bank of questions of every type. Click a card or use the filters to narrow the list." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[["lecture", FileText, "Lectures ready", `${ready}/${totalTopics}`], ["slides", MonitorPlay, "Slide decks", entries.filter((e) => e.slides).length], ["questions", PenLine, "Questions", totalQ], ["mastered", CheckCircle2, "You mastered", mastered]].map(([v, Icon, l, n]) => {
          const on = show === v;
          return (
            <button key={v} onClick={() => toggle(v)} aria-pressed={on} title={on ? "Show all topics" : `Show only: ${SHOW[v][0].toLowerCase()}`}
              className={`glass glossy lift flex cursor-pointer items-center gap-3 rounded-2xl p-4 text-left transition ${on ? "ring-2 ring-orange-500" : "hover:ring-1 hover:ring-orange-300"}`}>
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${on ? "accent-gradient text-white" : "bg-navy-50 text-navy-700"}`}><Icon size={20} aria-hidden /></span>
              <div className="min-w-0 flex-1"><div className="text-2xl font-extrabold tabular-nums text-slate-900">{n}</div><div className="text-xs font-semibold text-slate-600">{l}</div></div>
              {on && <X size={16} className="shrink-0 text-orange-600" aria-label="Clear filter" />}
            </button>
          );
        })}
      </div>

      <div className="glass space-y-3 rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Search topics</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
            <input className={`${inputCls} w-full pl-9`} placeholder="Search topics, subtopics, course code…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <label className="sr-only" htmlFor="learn-subject">Subject</label>
          <select id="learn-subject" className={`${inputCls} cursor-pointer`} value={subj} onChange={(e) => setSubj(e.target.value)}>
            <option value="all">All subjects</option>
            {topicList.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <Link href="/exam" className="accent-gradient inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-bold text-white"><ClipboardCheck size={16} aria-hidden /> Take a mock exam</Link>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented label="Status" value={show} onChange={setShow} options={Object.entries(SHOW).map(([v, [l]]) => [v, l])} />
          <Segmented label="Importance" value={prio} onChange={setPrio} options={[["all", "Any importance"], ...Object.entries(IMPORTANCE).map(([v, [l]]) => [v, l])]} />
          <span className="ml-auto text-sm font-semibold text-slate-600" aria-live="polite">{shown} of {totalTopics} topics</span>
          {filtered && <button onClick={reset} className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-xl px-3 text-sm font-semibold text-orange-700 ring-1 ring-orange-300 hover:bg-orange-50"><X size={14} aria-hidden /> Clear filters</button>}
        </div>
      </div>

      {shown === 0 && (
        <div className="glass rounded-3xl p-8 text-center text-slate-600">
          No topics match these filters. <button onClick={reset} className="cursor-pointer font-semibold text-orange-700 underline">Clear filters</button>
        </div>
      )}

      {topicList.subjects.map((s) => {
        const rows = s.topics.map((t, i) => ({ t, i, key: `${s.id}/${slug(t.t)}`, c: index[`${s.id}/${slug(t.t)}`] }))
          .filter((r) => match(s, r.t, r.c));
        if (!rows.length) return null;
        const done = s.topics.filter((t) => index[`${s.id}/${slug(t.t)}`]?.lecture).length;
        return (
          <section key={s.id} id={s.id} className="glass scroll-mt-24 rounded-3xl p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-slate-900">{s.name}</h2>
              <Badge>{s.code}</Badge>
              <span className="ml-auto text-xs font-semibold text-slate-500">{done}/{s.topics.length} lectures ready</span>
            </div>
            <ul className="grid gap-2 md:grid-cols-2">
              {rows.map(({ t, i, key, c }) => {
                const [imp, tone] = IMPORTANCE[t.p] || IMPORTANCE[2];
                return (
                  <li key={key}>
                    <Link href={`/learn/${key}`} className={`flex items-start gap-3 rounded-2xl p-3 ring-1 transition hover:ring-orange-300 ${c?.lecture ? "bg-surface/70 ring-slate-200" : "bg-slate-50/50 ring-slate-200/60"}`}>
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-extrabold ${c?.lecture ? "brand-gradient text-white" : "bg-slate-200 text-slate-500"}`}>{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold leading-snug text-slate-900">{t.t}</span>
                        <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                          <Badge tone={tone}>{imp}</Badge>
                          {c?.lecture ? <span className="inline-flex items-center gap-1 font-semibold text-emerald-700"><FileText size={12} aria-hidden /> Lecture</span> : <span className="text-slate-400">Being written</span>}
                          {c?.slides && <span className="inline-flex items-center gap-1 font-semibold text-sky-700"><MonitorPlay size={12} aria-hidden /> {c.slideCount} slides</span>}
                          {c?.questions > 0 && <span className="inline-flex items-center gap-1 font-semibold text-orange-700"><PenLine size={12} aria-hidden /> {c.questions} Q</span>}
                          {masteredIn(c) > 0 && <span className="inline-flex items-center gap-1 font-semibold text-emerald-700"><CheckCircle2 size={12} aria-hidden /> {masteredIn(c)}/{c.questions} mastered</span>}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
