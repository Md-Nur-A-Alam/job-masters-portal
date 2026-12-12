"use client";

import Link from "next/link";
import { ArrowRight, FileText, Sparkles } from "lucide-react";
import { DYNAMIC_NOTES } from "@/lib/dynamic-notes";
import { Badge, PageHeader } from "@/components/ui";
import { useLang } from "@/components/LangProvider";

export default function DynamicIndex() {
  const { lang, pick } = useLang();
  const t = (o) => (lang === "bn" ? o.bn : o.en);
  return (
    <div className="space-y-6">
      <PageHeader icon={Sparkles} eyebrow={pick("Library", "লাইব্রেরি")} title={pick("Dynamic notes", "ডাইনামিক নোট")}
        subtitle={pick("Scanned PDFs rewritten as web pages: same order, same book page numbers, nothing skipped. Some are interactive, with diagrams, simulators and quizzes; others are plain notes.", "স্ক্যান করা পিডিএফ ওয়েব পেজে নতুন করে লেখা: একই ক্রম, একই বইয়ের পৃষ্ঠা নম্বর, কিছু বাদ নয়। কিছু ইন্টারেক্টিভ (ডায়াগ্রাম, সিমুলেটর, কুইজ), কিছু সাধারণ নোট।")} />
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {DYNAMIC_NOTES.map((n) => (
          <li key={n.id} className="glass glossy lift flex flex-col gap-3 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <span className="accent-gradient grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white"><Sparkles size={20} aria-hidden /></span>
              <div className="min-w-0">
                <h2 className="font-bold leading-snug text-slate-900">{t(n.title)}</h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{t(n.blurb)}</p>
              </div>
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-2">
              <Badge tone="sky">{pick("Book pages", "বইয়ের পৃষ্ঠা")} {n.pages}</Badge>
              <Badge tone={n.kind === "notes" ? "slate" : "amber"}>{n.kind === "notes" ? pick("Notes", "নোট") : pick("Interactive", "ইন্টারেক্টিভ")}</Badge>
              <span className="ml-auto flex gap-2">
                <Link href={`/materials?open=${encodeURIComponent(n.pdf)}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold ring-1 ring-slate-200 hover:bg-slate-100 hover:text-orange-600"><FileText size={15} aria-hidden />{pick("Original PDF", "অরিজিনাল পিডিএফ")}</Link>
                <Link href={n.href} className="accent-gradient inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-white shadow">{pick("Open", "খুলুন")} <ArrowRight size={15} aria-hidden /></Link>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
