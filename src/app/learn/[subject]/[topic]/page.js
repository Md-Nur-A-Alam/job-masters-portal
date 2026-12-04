import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpenText, ClipboardCheck, History, MonitorPlay, PenLine, Presentation } from "lucide-react";
import contentIndex from "@/data/content-index.json";
import { allTopicParams, findTopic, loadTopic } from "@/lib/content";
import { slug } from "@/lib/slug";
import { IMPORTANCE, QTYPE } from "@/lib/learn-meta";
import past from "@/data/past-questions.json";
import Md from "@/components/Md";
import PrintButton from "@/components/learn/PrintButton";
import { Badge } from "@/components/ui";

export const generateStaticParams = allTopicParams;

export async function generateMetadata({ params }) {
  const { subject, topic } = await params;
  const f = findTopic(subject, topic);
  return { title: f ? `${f.topic.t} · ${f.subject.name}` : "Lecture" };
}

const btn = "inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition";

async function Lecture({ params }) {
  const { subject: sid, topic: tslug } = await params;
  const f = findTopic(sid, tslug);
  if (!f) notFound();
  const { subject, topic, index, prev, next } = f;
  const { lecture, slides, questions } = await loadTopic(sid, tslug);
  const toc = (lecture || "").split("\n").filter((l) => /^## /.test(l)).map((l) => l.replace(/^## /, "").trim());
  const asked = (past.questions || []).filter((q) => q.topic === `${sid}/${tslug}`);
  const [imp, impTone] = IMPORTANCE[topic.p] || IMPORTANCE[2];
  const types = Object.entries(questions.reduce((a, q) => ({ ...a, [q.type]: (a[q.type] || 0) + 1 }), {}));
  const base = `/learn/${sid}/${tslug}`;

  return (
    <div>
      <nav aria-label="Breadcrumb" className="no-print mb-3 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-500">
        <Link href="/learn" className="hover:text-orange-700">Learn</Link><span aria-hidden>/</span>
        <Link href={`/learn#${sid}`} className="hover:text-orange-700">{subject.name}</Link><span aria-hidden>/</span>
        <span className="text-slate-700">Topic {index + 1} of {subject.topics.length}</span>
      </nav>

      <header className="glass glossy rounded-3xl p-6 sm:p-8">
        <div className="print-only mb-2 text-xs text-slate-500">CSE Pathway · {subject.name} ({subject.code}) · Topic {index + 1}</div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={impTone}>{imp}</Badge>
          <Badge tone="indigo">{subject.name}</Badge>
          {questions.length > 0 && <Badge tone="emerald">{questions.length} questions</Badge>}
          {asked.length > 0 && <Badge tone="amber">Asked {asked.length}× before</Badge>}
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{topic.t}</h1>
        {topic.a?.length > 0 && <p className="mt-2 text-sm text-slate-600"><b className="text-slate-800">Covers:</b> {topic.a.join(" · ")}</p>}
        <div className="no-print mt-5 flex flex-wrap gap-2">
          {contentIndex[`${sid}/${tslug}`]?.deck && <a href={`/decks/${sid}/${tslug}.html`} target="_blank" rel="noopener" className={`${btn} accent-gradient text-white shadow`} title="Full interactive class deck with pen, whiteboard and practice (opens in a new tab)"><Presentation size={16} aria-hidden /> Full class deck</a>}
          {slides && <Link href={`${base}/slides`} className={`${btn} brand-gradient text-white shadow`}><MonitorPlay size={16} aria-hidden /> Quick slides</Link>}
          {questions.length > 0 && <Link href={`${base}/practice`} className={`${btn} accent-gradient text-white shadow`}><PenLine size={16} aria-hidden /> Practice ({questions.length})</Link>}
          {lecture && <PrintButton />}
          <Link href={`/exam?topics=${sid}/${tslug}`} className={`${btn} text-slate-700 ring-1 ring-slate-300 hover:text-orange-700`}><ClipboardCheck size={16} aria-hidden /> Quick test</Link>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="no-print lg:sticky lg:top-24 lg:self-start">
          {toc.length > 0 && (
            <nav aria-label="On this page" className="glass rounded-2xl p-4 text-sm">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">On this page</div>
              <ol className="space-y-1.5">{toc.map((h) => <li key={h}><a href={`#${slug(h)}`} className="block leading-snug text-slate-700 hover:text-orange-700">{h}</a></li>)}</ol>
            </nav>
          )}
          {types.length > 0 && (
            <div className="glass mt-3 rounded-2xl p-4 text-xs">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">Question bank</div>
              <ul className="space-y-1">{types.map(([t, n]) => <li key={t} className="flex justify-between"><span>{QTYPE[t]?.label || t}</span><b className="tabular-nums">{n}</b></li>)}</ul>
            </div>
          )}
        </aside>

        <article className="glass min-w-0 rounded-3xl p-6 sm:p-10">
          {lecture ? <Md>{lecture.replace(/^# .*\n/, "")}</Md> : (
            <div className="py-10 text-center">
              <BookOpenText size={36} className="mx-auto text-slate-400" aria-hidden />
              <p className="mt-3 font-semibold text-slate-800">This lecture is being written.</p>
              <p className="mt-1 text-sm text-slate-500">It will cover: {topic.a?.join(" · ") || topic.t}.</p>
            </div>
          )}

          {asked.length > 0 && (
            <section className="mt-10 border-t border-slate-200 pt-6">
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900"><History size={20} className="text-orange-600" aria-hidden /> Asked in past exams</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {asked.map((q) => (
                  <li key={q.id} className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
                    <div className="mb-1 flex flex-wrap gap-1.5"><Badge tone="indigo">{q.university}</Badge><Badge>{q.exam}</Badge>{q.year && <Badge>{q.year}{q.month ? ` · ${q.month}` : ""}</Badge>}</div>
                    {q.q}{q.source?.url && <> · <a href={q.source.url} target="_blank" rel="noreferrer" className="text-xs text-orange-700 underline">source</a></>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </div>

      <nav aria-label="Topics" className="no-print mt-6 grid gap-3 sm:grid-cols-2">
        {prev ? <Link href={`/learn/${sid}/${slug(prev.t)}`} className="glass lift flex items-center gap-3 rounded-2xl p-4"><ArrowLeft size={18} className="text-orange-600" aria-hidden /><span><span className="block text-xs text-slate-500">Previous topic</span><b className="text-slate-900">{prev.t}</b></span></Link> : <span />}
        {next && <Link href={`/learn/${sid}/${slug(next.t)}`} className="glass lift flex items-center justify-end gap-3 rounded-2xl p-4 text-right"><span><span className="block text-xs text-slate-500">Next topic</span><b className="text-slate-900">{next.t}</b></span><ArrowRight size={18} className="text-orange-600" aria-hidden /></Link>}
      </nav>
    </div>
  );
}

export default function Page({ params }) {
  return (
    <Suspense fallback={<div className="glass h-96 animate-pulse rounded-3xl" />}>
      <Lecture params={params} />
    </Suspense>
  );
}
