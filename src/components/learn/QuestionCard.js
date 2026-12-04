"use client";

import { useState } from "react";
import { Check, Eye, ThumbsDown, ThumbsUp, X } from "lucide-react";
import Md from "@/components/Md";
import { Badge } from "@/components/ui";
import { LEVEL, QTYPE } from "@/lib/learn-meta";

export const autoMarked = (q) => q.type === "mcq" || q.type === "truefalse";
const optionsOf = (q) => (q.type === "truefalse" ? ["True", "False"] : q.options || []);
const correctIndex = (q) => (q.type === "truefalse" ? (q.answer === true || q.answer === "True" ? 0 : 1) : q.answer);

// One question. mode "practice": instant feedback. mode "exam": records the response, feedback only when `reveal`.
export default function QuestionCard({ q, number, mode = "practice", response, onRespond, onMark, reveal = false, topicLabel }) {
  const [shown, setShown] = useState(false);
  const [draft, setDraft] = useState(response?.text || "");
  const t = QTYPE[q.type] || { label: q.type, tone: "slate" };
  const picked = response?.choice;
  const answered = picked != null;
  const showFeedback = mode === "practice" ? answered || shown : reveal;
  const right = correctIndex(q);

  return (
    <article className="glass rounded-2xl p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {number != null && <span className="grid h-7 min-w-7 place-items-center rounded-lg bg-navy-800 px-1.5 text-xs font-extrabold text-white">{number}</span>}
        <Badge tone={t.tone}>{t.label}</Badge>
        {q.level && <Badge>{LEVEL[q.level] || `Level ${q.level}`}</Badge>}
        {q.marks && <Badge tone="amber">{q.marks} marks</Badge>}
        {topicLabel && <span className="truncate text-xs text-slate-500">{topicLabel}</span>}
      </div>
      <Md className="prose-lecture text-[0.97rem]">{q.q}</Md>

      {autoMarked(q) ? (
        <ul className="mt-4 grid gap-2">
          {optionsOf(q).map((o, i) => {
            const isPicked = picked === i, isRight = i === right;
            const state = showFeedback ? (isRight ? "right" : isPicked ? "wrong" : "idle") : isPicked ? "picked" : "idle";
            const cls = {
              right: "bg-emerald-50 ring-emerald-400 text-emerald-900",
              wrong: "bg-rose-50 ring-rose-400 text-rose-900",
              picked: "bg-navy-50 ring-navy-400 text-navy-900",
              idle: "bg-surface/70 ring-slate-200 text-slate-800 hover:ring-orange-300",
            }[state];
            return (
              <li key={i}>
                <button disabled={mode === "practice" ? answered : reveal} onClick={() => onRespond?.({ choice: i, correct: i === right })}
                  className={`flex w-full cursor-pointer items-start gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm ring-1 transition disabled:cursor-default ${cls}`}>
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-slate-100 text-[11px] font-bold text-slate-600">
                    {state === "right" ? <Check size={13} className="text-emerald-700" /> : state === "wrong" ? <X size={13} className="text-rose-700" /> : String.fromCharCode(65 + i)}
                  </span>
                  <span className="min-w-0 flex-1"><Md className="prose-lecture text-sm [&>*]:m-0">{String(o)}</Md></span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-4">
          <label className="sr-only" htmlFor={`a-${q.id}`}>Your answer</label>
          <textarea id={`a-${q.id}`} rows={q.type === "written" || q.type === "code" || q.type === "demo" ? 5 : 3} value={draft} disabled={reveal}
            onChange={(e) => { setDraft(e.target.value); onRespond?.({ ...response, text: e.target.value }); }}
            placeholder="Write or outline your answer first (optional), then compare."
            className="w-full rounded-xl border border-slate-200 bg-surface/70 p-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-200" />
          {mode === "practice" && !shown && (
            <button onClick={() => setShown(true)} className="mt-2 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white brand-gradient"><Eye size={16} aria-hidden /> Show model answer</button>
          )}
        </div>
      )}

      {showFeedback && (
        <div className="mt-4 space-y-3">
          {!autoMarked(q) && q.answer && (
            <div className="rounded-xl bg-emerald-50/70 p-4 ring-1 ring-emerald-200">
              <div className="mb-1 text-xs font-bold uppercase tracking-wider text-emerald-800">Model answer</div>
              <Md className="prose-lecture text-sm">{String(q.answer)}</Md>
            </div>
          )}
          {q.explain && (
            <div className="rounded-xl bg-sky-50 p-4 ring-1 ring-sky-200">
              <div className="mb-1 text-xs font-bold uppercase tracking-wider text-sky-800">Why</div>
              <Md className="prose-lecture text-sm">{q.explain}</Md>
            </div>
          )}
          {!autoMarked(q) && onMark && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">How did you do?</span>
              <button onClick={() => onMark(true)} aria-pressed={response?.self === true} className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold ring-1 ${response?.self === true ? "bg-emerald-600 text-white ring-emerald-600" : "text-emerald-800 ring-emerald-300 hover:bg-emerald-50"}`}><ThumbsUp size={14} aria-hidden /> I got it</button>
              <button onClick={() => onMark(false)} aria-pressed={response?.self === false} className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold ring-1 ${response?.self === false ? "bg-rose-600 text-white ring-rose-600" : "text-rose-800 ring-rose-300 hover:bg-rose-50"}`}><ThumbsDown size={14} aria-hidden /> Not yet</button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
