"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpenText, Check, CheckCheck, ChevronDown, ChevronRight, ChevronsDownUp, ChevronsUpDown, Dumbbell, MessageCircleQuestion, Presentation } from "lucide-react";
import contentIndex from "@/data/content-index.json";
import prep from "@/data/prep-lecturer.json";
import { useLang } from "./LangProvider";
import { Badge, Bar, Card, ProgressRing, Segmented } from "./ui";
import { useLocal } from "@/lib/useLocal";
import { slug } from "@/lib/slug";
import { KIND, PRIO, SRC, TOTAL_WEIGHT, atomKey, data, metaFor, topicKey } from "@/lib/subjects";

const qTone = { written: "indigo", viva: "emerald", demo: "amber", mcq: "sky" };

export default function SubjectTopics({ id }) {
  const { t } = useLang();
  const idx = data.subjects.findIndex((s) => s.id === id);
  const s = data.subjects[idx];
  const prev = data.subjects[(idx - 1 + data.subjects.length) % data.subjects.length];
  const next = data.subjects[(idx + 1) % data.subjects.length];
  const meta = metaFor(id);
  const Icon = meta.icon;

  const [done, setDone] = useLocal("topic-list", {});
  const [atoms, setAtoms] = useLocal("topic-atoms", {});
  const [prio, setPrio] = useState("all");
  const [kinds, setKinds] = useState([]);
  const [hideDone, setHideDone] = useState(false);
  const [open, setOpen] = useState({});
  const [flash, setFlash] = useState(null);

  // Deep link: /topics/os#bankers-algorithm opens and highlights that topic.
  useEffect(() => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!h) return;
    setOpen((o) => ({ ...o, [h]: true }));
    setFlash(h);
    setTimeout(() => document.getElementById(h)?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
    setTimeout(() => setFlash(null), 2200);
  }, []);

  const questions = useMemo(
    () => prep.segments.flatMap((seg) => seg.subjects.filter((x) => meta.prep.includes(x.id)).flatMap((x) => x.topics.flatMap((tp) => tp.questions.map((qq) => ({ ...qq, topic: tp.name }))))),
    [meta.prep]
  );
  const [qType, setQType] = useState("all");

  const sDone = s.topics.filter((tp) => done[topicKey(s, tp)]).length;
  const counts = [1, 2, 3].map((p) => s.topics.filter((tp) => tp.p === p).length);
  const visible = s.topics
    .map((tp, i) => ({ tp, n: i + 1 }))
    .filter(({ tp }) => (prio === "all" || tp.p === +prio) && (!kinds.length || kinds.some((k) => tp.k.includes(k))) && (!hideDone || !done[topicKey(s, tp)]));

  const toggleTopic = (tp, v) => setDone((d) => ({ ...d, [topicKey(s, tp)]: v }));
  const toggleAtom = (tp, a, v) => {
    const nextAtoms = { ...atoms, [atomKey(s, tp, a)]: v };
    setAtoms(nextAtoms);
    // A topic counts as done once every subtopic is ticked.
    const all = tp.a.every((x) => nextAtoms[atomKey(s, tp, x)]);
    if (all !== !!done[topicKey(s, tp)]) toggleTopic(tp, all);
  };
  const setAllOpen = (v) => setOpen(Object.fromEntries(s.topics.map((tp) => [slug(tp.t), v])));

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/topics" className="font-medium hover:text-orange-600">{t("topics")}</Link>
        <ChevronRight size={14} aria-hidden />
        <span className="font-semibold text-slate-800">{s.name}</span>
      </nav>

      <section className="brand-gradient glossy relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-navy-900/25 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-orange-500/30 blur-3xl" aria-hidden />
        <div className="relative flex flex-wrap items-center gap-6">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur"><Icon size={30} aria-hidden /></span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold uppercase tracking-widest text-orange-300">{s.code}</div>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{s.name}</h1>
            <p className="mt-1.5 max-w-2xl text-sm text-white/80">{s.why}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-white/15 px-2.5 py-1 font-semibold">{s.topics.length} topics</span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 font-semibold">{counts[0]} must · {counts[1]} should · {counts[2]} good to know</span>
              {s.weight > 0 && <span className="rounded-full bg-orange-500/90 px-2.5 py-1 font-semibold">~{Math.round((s.weight / TOTAL_WEIGHT) * 100)}% of a typical test</span>}
            </div>
          </div>
          <div className="rounded-2xl bg-white/95 p-2 dark:bg-white/10">
            <ProgressRing value={sDone / s.topics.length} size={84} stroke={8} label={`${sDone} of ${s.topics.length} topics done`} />
          </div>
        </div>
      </section>

      <div className="glass sticky top-[84px] z-30 flex flex-wrap items-center gap-2 rounded-2xl p-2 print:hidden">
        <Segmented label="Priority" value={prio} onChange={setPrio} options={[["all", "All"], ["1", "Must"], ["2", "Should"], ["3", "Good to know"]]} />
        <div className="flex flex-wrap gap-1" role="group" aria-label="Question type">
          {Object.entries(KIND).map(([k, [l]]) => {
            const on = kinds.includes(k);
            return (
              <button
                key={k}
                onClick={() => setKinds((x) => (on ? x.filter((y) => y !== k) : [...x, k]))}
                aria-pressed={on}
                className={`min-h-9 cursor-pointer rounded-xl px-3 text-xs font-semibold ring-1 transition ${on ? "bg-orange-50 text-orange-800 ring-orange-300" : "text-slate-600 ring-slate-200 hover:ring-orange-300"}`}
              >
                {l}
              </button>
            );
          })}
        </div>
        <label className="flex min-h-9 cursor-pointer items-center gap-2 px-2 text-sm text-slate-700">
          <input type="checkbox" className="h-4 w-4 accent-orange-600" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} /> Hide done
        </label>
        <div className="ml-auto flex gap-1">
          <button onClick={() => setAllOpen(true)} className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl text-slate-600 hover:bg-surface/70 dark:hover:bg-white/10" aria-label={t("expandAll")} title={t("expandAll")}><ChevronsUpDown size={17} /></button>
          <button onClick={() => setAllOpen(false)} className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl text-slate-600 hover:bg-surface/70 dark:hover:bg-white/10" aria-label={t("collapseAll")} title={t("collapseAll")}><ChevronsDownUp size={17} /></button>
          <button
            onClick={() => setDone((d) => ({ ...d, ...Object.fromEntries(s.topics.map((tp) => [topicKey(s, tp), true])) }))}
            className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            <CheckCheck size={16} aria-hidden /> {t("markAll")}
          </button>
        </div>
      </div>

      <ol className="stagger space-y-3">
        {visible.map(({ tp, n }) => {
          const k = topicKey(s, tp);
          const sl = slug(tp.t);
          const isOpen = open[sl] ?? false;
          const aDone = tp.a.filter((a) => atoms[atomKey(s, tp, a)]).length;
          const isDone = !!done[k];
          return (
            <li key={k} id={sl} className={`glass glossy scroll-mt-40 rounded-2xl transition-all duration-300 ${isDone ? "opacity-70" : ""} ${flash === sl ? "ring-2 ring-orange-400" : ""}`}>
              <div className="flex items-start gap-3 p-4">
                <button
                  onClick={() => toggleTopic(tp, !isDone)}
                  aria-pressed={isDone}
                  aria-label={isDone ? `Mark ${tp.t} not done` : `Mark ${tp.t} done`}
                  className={`mt-0.5 grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-lg ring-1 transition-all duration-200 ${isDone ? "accent-gradient text-white ring-transparent" : "bg-surface/60 text-transparent ring-slate-300 hover:ring-orange-400"}`}
                >
                  <Check size={16} strokeWidth={3} aria-hidden />
                </button>
                <button onClick={() => setOpen((o) => ({ ...o, [sl]: !isOpen }))} aria-expanded={isOpen} className="min-w-0 flex-1 cursor-pointer text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold tabular-nums text-slate-500">{String(n).padStart(2, "0")}</span>
                    <span className={`font-semibold text-slate-900 ${isDone ? "line-through decoration-orange-500/60" : ""}`}>{tp.t}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <Badge tone={PRIO[tp.p][1]}>{PRIO[tp.p][0]}</Badge>
                    {tp.k.map((x) => <Badge key={x} tone={KIND[x][1]}>{KIND[x][0]}</Badge>)}
                    {tp.s.map((x) => <Badge key={x} tone={SRC[x][1]}>{SRC[x][0]}</Badge>)}
                    <span className="ml-1 text-xs text-slate-500">{aDone}/{tp.a.length} subtopics</span>
                    {contentIndex[`${s.id}/${sl}`]?.lecture && <Badge tone="emerald">Lecture ready</Badge>}
                  </div>
                </button>
                <ChevronDown size={20} className={`mt-1 shrink-0 text-slate-500 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} aria-hidden />
              </div>
              <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div className="overflow-hidden">
                  <div className="px-4 pb-4 pl-14">
                    <Bar value={aDone / tp.a.length} className="mb-3" />
                    {contentIndex[`${s.id}/${sl}`] && (
                      <div className="mb-3 flex flex-wrap gap-2">
                        {[
                          [`/learn/${s.id}/${sl}`, "Lecture", BookOpenText, contentIndex[`${s.id}/${sl}`].lecture],
                          [`/learn/${s.id}/${sl}/slides`, "Slides", Presentation, contentIndex[`${s.id}/${sl}`].slides],
                          [`/learn/${s.id}/${sl}/practice`, `Practice (${contentIndex[`${s.id}/${sl}`].questions})`, Dumbbell, contentIndex[`${s.id}/${sl}`].questions > 0],
                        ].filter((x) => x[3]).map(([href, label, Icon]) => (
                          <Link key={href} href={href} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-surface/70 px-3 text-sm font-semibold text-slate-800 ring-1 ring-slate-300 transition hover:text-orange-700 hover:ring-orange-400">
                            <Icon size={15} aria-hidden /> {label}
                          </Link>
                        ))}
                      </div>
                    )}
                    <ul className="grid gap-1.5 sm:grid-cols-2">
                      {tp.a.map((a) => {
                        const on = !!atoms[atomKey(s, tp, a)];
                        return (
                          <li key={a}>
                            <label className={`flex min-h-10 cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2 text-sm ring-1 transition ${on ? "bg-emerald-50 text-emerald-900 ring-emerald-200" : "bg-surface/50 text-slate-700 ring-slate-200 hover:ring-orange-300"}`}>
                              <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-orange-600" checked={on} onChange={(e) => toggleAtom(tp, a, e.target.checked)} />
                              <span>{a}</span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
        {!visible.length && <li className="glass rounded-2xl p-6 text-center text-sm text-slate-500">{t("noResults")}</li>}
      </ol>

      {questions.length > 0 && (
        <Card title={`Practice questions (${questions.length})`} icon={MessageCircleQuestion} action={<Segmented label="Question type" value={qType} onChange={setQType} options={[["all", "All"], ["written", "Written"], ["viva", "Viva"], ["demo", "Demo"], ["mcq", "MCQ"]].filter(([v]) => v === "all" || questions.some((x) => x.type === v))} />}>
          <ul className="space-y-2">
            {questions.filter((x) => qType === "all" || x.type === qType).map((x, i) => (
              <li key={i} className="flex items-start gap-3 rounded-xl bg-surface/50 p-3 text-sm ring-1 ring-slate-200">
                <Badge tone={qTone[x.type]}>{x.type}</Badge>
                <span className="flex-1 text-slate-800">{x.q}<span className="mt-0.5 block text-xs text-slate-500">{x.topic}</span></span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2 print:hidden">
        <Link href={`/topics/${prev.id}`} className="glass lift group flex items-center gap-3 rounded-2xl p-4">
          <ArrowLeft size={18} className="text-slate-500 transition group-hover:-translate-x-1 group-hover:text-orange-600" aria-hidden />
          <span><span className="block text-xs text-slate-500">{t("prevSubject")}</span><span className="font-semibold text-slate-900">{prev.name}</span></span>
        </Link>
        <Link href={`/topics/${next.id}`} className="glass lift group flex items-center justify-end gap-3 rounded-2xl p-4 text-right">
          <span><span className="block text-xs text-slate-500">{t("nextSubject")}</span><span className="font-semibold text-slate-900">{next.name}</span></span>
          <ArrowRight size={18} className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-orange-600" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
