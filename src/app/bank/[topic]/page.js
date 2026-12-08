import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ClipboardCheck, PenLine } from "lucide-react";
import { BANK, bankParams, bankTopic, loadBank } from "@/lib/bank";
import Md from "@/components/Md";
import PrintButton from "@/components/learn/PrintButton";
import { Badge } from "@/components/ui";

export const generateStaticParams = bankParams;

export async function generateMetadata({ params }) {
  const t = bankTopic((await params).topic);
  return { title: t ? `${t.name} · Bank ICT` : "Bank ICT" };
}

const btn = "inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition";

async function Body({ params }) {
  const id = (await params).topic;
  const t = bankTopic(id);
  if (!t) notFound();
  const i = BANK.topics.indexOf(t);
  const prev = BANK.topics[i - 1], next = BANK.topics[i + 1];
  const { lecture, questions } = await loadBank(id);
  const years = [...new Set(questions.map((q) => q.year).filter(Boolean))];
  return (
    <div>
      <nav className="no-print mb-3 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
        <Link href="/bank" className="hover:text-orange-700">Bank & Govt ICT</Link><span aria-hidden>/</span><span className="text-slate-700">Topic {i + 1} of {BANK.topics.length}</span>
      </nav>
      <header className="glass glossy rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap gap-2"><Badge tone={t.weight === 3 ? "rose" : "amber"}>{t.weight === 3 ? "High yield" : "Medium yield"}</Badge>{questions.length > 0 && <Badge tone="emerald">{questions.length} questions</Badge>}{years.length > 0 && <Badge tone="sky">Asked {years.join(", ")}</Badge>}</div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{t.name}</h1>
        <p className="mt-1 text-lg font-semibold text-navy-700">{t.bn}</p>
        <p className="mt-2 text-sm text-slate-600">{t.summary}</p>
        <div className="no-print mt-5 flex flex-wrap gap-2">
          {questions.length > 0 && <Link href={`/bank/qbank?topic=${id}`} className={`${btn} accent-gradient text-white shadow`}><PenLine size={16} aria-hidden /> Practice ({questions.length})</Link>}
          {questions.length > 0 && <Link href={`/bank/exam?topics=${id}`} className={`${btn} text-slate-700 ring-1 ring-slate-300 hover:text-orange-700`}><ClipboardCheck size={16} aria-hidden /> Topic test</Link>}
          {lecture && <PrintButton />}
        </div>
      </header>
      <div className="mt-6 grid gap-6">
        {lecture ? <article className="glass rounded-3xl p-6 sm:p-8"><Md className="prose-lecture">{lecture}</Md></article>
          : <p className="glass rounded-2xl p-8 text-sm text-slate-600">The lecture for this topic is being written.</p>}
      </div>
      <div className="no-print mt-6 flex items-center justify-between">
        {prev ? <Link href={`/bank/${prev.id}`} className={`${btn} ring-1 ring-slate-300 text-slate-700`}><ArrowLeft size={16} aria-hidden /> {prev.name}</Link> : <span />}
        {next ? <Link href={`/bank/${next.id}`} className={`${btn} ring-1 ring-slate-300 text-slate-700`}>{next.name} <ArrowRight size={16} aria-hidden /></Link> : <span />}
      </div>
    </div>
  );
}

export default function Page({ params }) {
  return <Suspense fallback={<div className="glass h-96 animate-pulse rounded-3xl" />}><Body params={params} /></Suspense>;
}
