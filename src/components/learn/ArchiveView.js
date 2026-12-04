"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Archive, ExternalLink, Flame, Search } from "lucide-react";
import data from "@/data/past-questions.json";
import topicList from "@/data/topic-list.json";
import { slug } from "@/lib/slug";
import { QTYPE } from "@/lib/learn-meta";
import { Badge, Card, PageHeader, inputCls } from "@/components/ui";

const titles = Object.fromEntries(topicList.subjects.flatMap((s) => s.topics.map((t) => [`${s.id}/${slug(t.t)}`, `${s.name}: ${t.t}`])));
const uniq = (a) => [...new Set(a.filter(Boolean))].sort();

export default function ArchiveView() {
  const qs = data.questions || [];
  const sources = Object.fromEntries((data.sources || []).map((s) => [s.id, s]));
  const [f, setF] = useState({ university: "", exam: "", year: "", subject: "", q: "" });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const list = useMemo(() => qs.filter((x) =>
    (!f.university || x.university === f.university) && (!f.exam || x.exam === f.exam) && (!f.year || String(x.year) === f.year) &&
    (!f.subject || x.topic?.startsWith(`${f.subject}/`)) && (!f.q || `${x.q} ${x.university} ${titles[x.topic] || ""}`.toLowerCase().includes(f.q.toLowerCase()))), [qs, f]);
  const heat = Object.entries(list.reduce((a, x) => (x.topic ? { ...a, [x.topic]: (a[x.topic] || 0) + 1 } : a), {})).sort((a, b) => b[1] - a[1]).slice(0, 15);
  const max = heat[0]?.[1] || 1;
  const groups = Object.entries(list.reduce((a, x) => { const k = `${x.university} · ${x.exam}${x.year ? ` · ${x.year}` : ""}${x.month ? ` ${x.month}` : ""}`; (a[k] ||= []).push(x); return a; }, {}))
    .sort((a, b) => String(b[1][0].year || "").localeCompare(String(a[1][0].year || "")));

  return (
    <div className="space-y-6">
      <PageHeader icon={Archive} eyebrow="Archive" title="Past questions"
        subtitle="Questions reported from past lecturer recruitment tests, M.Sc. admission tests and related CSE exams, by university, year and month, each linked to the topic it tests. Written in our own words with the source; open the source for the original." />
      <div className="grid gap-3 sm:grid-cols-4">
        {[["Questions", qs.length], ["Universities / bodies", uniq(qs.map((x) => x.university)).length], ["Years", uniq(qs.map((x) => x.year)).length], ["Sources", (data.sources || []).length]].map(([l, v]) => (
          <div key={l} className="glass glossy rounded-2xl p-4"><div className="text-2xl font-extrabold tabular-nums text-slate-900">{v}</div><div className="text-xs font-semibold text-slate-600">{l}</div></div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-[220px] flex-1"><span className="sr-only">Search</span><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden /><input className={`${inputCls} w-full pl-9`} placeholder="Search questions…" value={f.q} onChange={set("q")} /></label>
        {[["university", "All universities", uniq(qs.map((x) => x.university))], ["exam", "All exams", uniq(qs.map((x) => x.exam))], ["year", "All years", uniq(qs.map((x) => String(x.year || ""))).reverse()]].map(([k, l, opts]) => (
          <select key={k} aria-label={l} className={inputCls} value={f[k]} onChange={set(k)}><option value="">{l}</option>{opts.map((o) => <option key={o}>{o}</option>)}</select>
        ))}
        <select aria-label="Subject" className={inputCls} value={f.subject} onChange={set("subject")}><option value="">All subjects</option>{topicList.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      </div>

      {!qs.length ? (
        <Card><p className="text-sm text-slate-600">{data.note}</p></Card>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
          <div className="space-y-4">
            {groups.map(([g, items]) => (
              <Card key={g} title={g} action={<Badge>{items.length}</Badge>}>
                <ol className="space-y-2">
                  {items.map((x) => (
                    <li key={x.id} className="rounded-xl bg-surface/60 p-3 text-sm ring-1 ring-slate-200">
                      <div className="mb-1 flex flex-wrap items-center gap-1.5">
                        {x.type && <Badge tone={QTYPE[x.type]?.tone || "slate"}>{QTYPE[x.type]?.label || x.type}</Badge>}
                        {x.topic && <Link href={`/learn/${x.topic}`} className="text-xs font-semibold text-navy-700 hover:text-orange-700">{titles[x.topic] || x.topic} →</Link>}
                        {x.confidence && <Badge tone={x.confidence === "verified" ? "emerald" : "amber"}>{x.confidence}</Badge>}
                      </div>
                      <p className="text-slate-800">{x.q}</p>
                      {(sources[x.source]?.url || x.source?.url) && <a href={sources[x.source]?.url || x.source.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-orange-700 underline"><ExternalLink size={11} aria-hidden /> {sources[x.source]?.name || x.source?.name || "source"}</a>}
                    </li>
                  ))}
                </ol>
              </Card>
            ))}
          </div>
          <Card title="Most asked topics" icon={Flame} className="xl:sticky xl:top-24 xl:self-start">
            <ul className="space-y-2 text-xs">
              {heat.map(([t, n]) => (
                <li key={t}>
                  <Link href={`/learn/${t}`} className="group block">
                    <span className="flex justify-between gap-2"><span className="truncate font-semibold text-slate-800 group-hover:text-orange-700">{titles[t] || t}</span><b className="tabular-nums">{n}</b></span>
                    <span className="mt-1 block h-1.5 rounded-full bg-slate-200"><span className="block h-full rounded-full bg-rose-500" style={{ width: `${(n / max) * 100}%` }} /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </div>
  );
}
