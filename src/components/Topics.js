"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, BookMarked, Flame, ListChecks, Printer, Search, Sparkles, Target } from "lucide-react";
import { useLang } from "./LangProvider";
import { Badge, Bar, Card, Kpi, PageHeader, ProgressRing, Segmented, inputCls } from "./ui";
import { useLocal } from "@/lib/useLocal";
import { slug } from "@/lib/slug";
import { GROUPS, PRIO, TOTAL_WEIGHT, data, metaFor, topicKey } from "@/lib/subjects";

export default function Topics() {
  const { t, lang } = useLang();
  const [done] = useLocal("topic-list", {});
  const [group, setGroup] = useState("all");
  const [q, setQ] = useState("");

  const all = data.subjects.flatMap((s) => s.topics.map((tp) => ({ s, tp })));
  const isDone = ({ s, tp }) => !!done[topicKey(s, tp)];
  const doneCount = all.filter(isDone).length;
  const must = all.filter(({ tp }) => tp.p === 1);
  const mustDone = must.filter(isDone).length;

  const stats = useMemo(
    () =>
      Object.fromEntries(
        data.subjects.map((s) => {
          const m = s.topics.filter((tp) => tp.p === 1);
          return [s.id, { done: s.topics.filter((tp) => done[topicKey(s, tp)]).length, mustLeft: m.filter((tp) => !done[topicKey(s, tp)]).length, must: m.length, pct: Math.round((s.weight / TOTAL_WEIGHT) * 100) }];
        })
      ),
    [done]
  );

  // Decision helper: subjects ordered by marks still at stake; round-robin one must-topic from each.
  const ranking = useMemo(
    () => data.subjects.filter((s) => s.weight > 0).sort((a, b) => (b.weight * stats[b.id].mustLeft) / stats[b.id].must - (a.weight * stats[a.id].mustLeft) / stats[a.id].must),
    [stats]
  );
  const nextUp = useMemo(() => {
    const queues = ranking.map((s) => s.topics.filter((tp) => tp.p === 1 && !done[topicKey(s, tp)]).sort((a, b) => b.s.includes("N") - a.s.includes("N")).map((tp) => ({ s, tp })));
    const out = [];
    for (let i = 0; out.length < 6 && queues.some((qq) => qq.length > i); i++) queues.forEach((qq) => qq[i] && out.length < 6 && out.push(qq[i]));
    return out;
  }, [ranking, done]);

  const needle = q.trim().toLowerCase();
  const hits = needle ? all.filter(({ s, tp }) => `${tp.t} ${tp.a.join(" ")} ${s.name}`.toLowerCase().includes(needle)).slice(0, 40) : [];
  const shown = data.subjects.filter((s) => group === "all" || metaFor(s.id).group === group);

  return (
    <div className="space-y-6">
      <PageHeader icon={ListChecks} eyebrow="Lecturer written test & viva" title={t("topics")} subtitle={data.sourceNote}>
        <button onClick={() => window.print()} className="glass inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-slate-700 transition hover:text-orange-600 print:hidden">
          <Printer size={16} aria-hidden /> Print / PDF
        </button>
      </PageHeader>

      <div className="stagger grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi icon={BookMarked} label={t("subjects")} value={data.subjects.length} sub={`${all.length} topics`} />
        <Kpi icon={Flame} tone="rose" label={t("mustKnow")} value={`${mustDone}/${must.length}`} sub={`${Math.round((mustDone / must.length) * 100)}% done`} />
        <Kpi icon={Target} tone="emerald" label={t("progress")} value={`${Math.round((doneCount / all.length) * 100)}%`} sub={`${doneCount} of ${all.length} topics`} />
        <Kpi icon={Sparkles} tone="amber" label="From your own list" value={all.filter(({ tp }) => tp.s.includes("N")).length} sub="C, OOP, OS and viva" />
      </div>

      <div className="grid gap-6 lg:grid-cols-5 print:hidden">
        <Card title={t("studyNext")} icon={Sparkles} className="lg:col-span-3">
          <p className="mb-3 text-xs text-slate-500">One unfinished must-know topic from each high-mark subject in turn. Topics from your own list come first.</p>
          <ol className="grid gap-2 sm:grid-cols-2">
            {nextUp.map(({ s, tp }, i) => {
              const Icon = metaFor(s.id).icon;
              return (
                <li key={topicKey(s, tp)}>
                  <Link href={`/topics/${s.id}#${slug(tp.t)}`} className="group flex items-center gap-3 rounded-2xl bg-surface/60 p-3 ring-1 ring-slate-200 transition hover:ring-orange-300">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-700"><Icon size={17} aria-hidden /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-900">{i + 1}. {tp.t}</span>
                      <span className="block truncate text-xs text-slate-500">{s.name}</span>
                    </span>
                    <ArrowRight size={16} className="text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-orange-600" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ol>
          {!nextUp.length && <p className="text-sm text-emerald-700">All must-know topics are done. Move on to the “Should” topics.</p>}
        </Card>
        <Card title="Where the marks are" icon={Target} className="lg:col-span-2">
          <ul className="space-y-2.5 text-sm">
            {ranking.slice(0, 8).map((s) => (
              <li key={s.id}>
                <div className="mb-1 flex justify-between gap-2">
                  <Link href={`/topics/${s.id}`} className="truncate font-medium text-slate-800 hover:text-orange-600">{s.name}</Link>
                  <span className="shrink-0 text-xs text-slate-500">~{stats[s.id].pct}% · {stats[s.id].must - stats[s.id].mustLeft}/{stats[s.id].must} must</span>
                </div>
                <Bar value={stats[s.id].pct / 15} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">Shares are our estimate from common private-university test patterns, not an official split.</p>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Segmented label="Subject group" value={group} onChange={setGroup} options={GROUPS.map(([v, l]) => [v, l[lang] || l.en])} />
        <label className="relative ml-auto w-full sm:w-72">
          <span className="sr-only">{t("search")}</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden />
          <input className={`${inputCls} w-full pl-9`} placeholder="Search every topic…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>

      {needle ? (
        <Card title={`${hits.length} matching topics`} icon={Search}>
          <ul className="divide-y divide-slate-200/70">
            {hits.map(({ s, tp }) => (
              <li key={topicKey(s, tp)}>
                <Link href={`/topics/${s.id}#${slug(tp.t)}`} className="flex flex-wrap items-center gap-2 py-2.5 text-sm hover:text-orange-600">
                  <span className="font-semibold text-slate-900">{tp.t}</span>
                  <Badge tone={PRIO[tp.p][1]}>{PRIO[tp.p][0]}</Badge>
                  <span className="text-xs text-slate-500">{s.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          {!hits.length && <p className="text-sm text-slate-500">{t("noResults")}</p>}
        </Card>
      ) : (
        <div key={group} className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((s) => {
            const st = stats[s.id];
            const Icon = metaFor(s.id).icon;
            return (
              <Link key={s.id} href={`/topics/${s.id}`} className="glass glossy lift group flex flex-col rounded-3xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="brand-gradient grid h-12 w-12 place-items-center rounded-2xl text-white shadow-md shadow-navy-900/20"><Icon size={22} aria-hidden /></span>
                  <ProgressRing value={st.done / s.topics.length} size={52} label={`${s.name} progress`} />
                </div>
                <h3 className="mt-4 text-base font-bold leading-snug text-slate-900">{s.name}</h3>
                <p className="text-xs font-medium text-slate-500">{s.code}</p>
                <p className="mt-2 line-clamp-2 text-sm text-slate-600">{s.why}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2 pt-1">
                  {s.weight > 0 && <Badge tone="indigo">~{st.pct}% of test</Badge>}
                  <Badge tone={st.mustLeft ? "rose" : "emerald"}>{st.mustLeft ? `${st.mustLeft} must left` : "Must-know done"}</Badge>
                  <Badge>{s.topics.length} topics</Badge>
                  <ArrowRight size={18} className="ml-auto text-slate-500 transition group-hover:translate-x-1 group-hover:text-orange-600" aria-hidden />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
