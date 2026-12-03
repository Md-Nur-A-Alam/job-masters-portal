"use client";

import jobsData from "@/data/jobs.json";
import universities from "@/data/universities.json";
import { useLang } from "./LangProvider";
import { Badge, Card, ExtLink, PageHeader } from "./ui";
import { daysBetween, fmt, toDate, useToday } from "@/lib/dates";
import { useLocal } from "@/lib/useLocal";

const relTone = { cse: "emerald", related: "amber", "cse-senior": "sky" };

function Countdown({ deadline, today }) {
  const { t } = useLang();
  if (!deadline) return <Badge>No deadline shown</Badge>;
  if (!today) return <Badge>{fmt(deadline)}</Badge>;
  const d = daysBetween(today, toDate(deadline));
  if (d < 0) return <Badge tone="slate">{t("closed")}</Badge>;
  if (d === 0) return <Badge tone="rose">{t("closesToday")}</Badge>;
  return <Badge tone={d <= 7 ? "rose" : d <= 21 ? "amber" : "emerald"}>{d} {t("daysLeft")}</Badge>;
}

export default function Jobs() {
  const { t, lang } = useLang();
  const today = useToday();
  const [watch] = useLocal("watchlist", []);
  const watched = universities.filter((u) => watch.includes(u.id));
  const portals = universities.filter((u) => u.hasCSE && u.careerPortal && u.tier <= 2);

  return (
    <div className="space-y-6">
      <PageHeader title={t("jobs")} subtitle={jobsData.note} />

      <Card title={`${t("openJobs")} (checked ${fmt(jobsData.verifiedOn, lang)})`}>
        <div className="grid gap-3 md:grid-cols-2">
          {jobsData.jobs.map((j) => (
            <div key={j.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="font-semibold">{j.title}</div>
                <Countdown deadline={j.deadline} today={today} />
              </div>
              <div className="text-sm text-slate-600">{j.university}</div>
              <div className="mt-2 flex flex-wrap gap-1">
                <Badge tone={relTone[j.relevance]}>{j.relevance}</Badge>
                <Badge>{j.employment}</Badge>
              </div>
              <div className="mt-2 text-sm">{t("deadline")}: <b>{j.deadline ? fmt(j.deadline, lang) : "see post"}</b>{j.posted ? ` · posted ${fmt(j.posted, lang)}` : ""}</div>
              {j.deadlineNote && <div className="text-xs text-slate-500">{j.deadlineNote}</div>}
              <div className="mt-1 text-sm">{t("salary")}: {j.salary}</div>
              <ul className="mt-2 list-disc pl-5 text-xs text-slate-600">{j.requirements.map((r) => <li key={r}>{r}</li>)}</ul>
              <div className="mt-2 text-sm"><ExtLink href={j.url}>Open circular ↗</ExtLink></div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={t("history")}>
          <ul className="space-y-2 text-sm">
            {jobsData.recentHistory.map((h, i) => (
              <li key={i} className="border-b border-slate-100 pb-2">
                <ExtLink href={h.url}>{h.university}</ExtLink>
                <div>{h.title}</div>
                <div className="text-xs text-slate-500">{h.posted ? `Posted ${h.posted}` : ""} {h.deadline ? `· deadline ${h.deadline}` : ""}</div>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-slate-500">Past posts show which universities hire CSE lecturers and in which months.</p>
        </Card>

        <Card title={t("aggregators")}>
          <ul className="space-y-2 text-sm">
            {jobsData.aggregators.map((a) => (
              <li key={a.name}><ExtLink href={a.url}>{a.name} ↗</ExtLink><div className="text-xs text-slate-600">{a.tip}</div></li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title={`${t("watchlist")} (${watched.length})`}>
        {watched.length === 0 ? (
          <p className="text-sm text-slate-500">Star universities on the Universities page and they appear here with their career links.</p>
        ) : (
          <ul className="grid gap-2 md:grid-cols-2 text-sm">
            {watched.map((u) => (
              <li key={u.id} className="rounded-lg border border-slate-200 p-2">
                <b>{u.acronym}</b> · <ExtLink href={u.careerPortal || u.website}>{u.careerPortal ? "career page" : "website"} ↗</ExtLink>
                <div className="text-xs text-slate-500">{u.circularChannels?.join(" · ")}</div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title={t("checkEvery")}>
        <div className="grid gap-4 text-sm md:grid-cols-3">
          <div><b>Every week</b><p className="text-slate-600">bdjobs search &ldquo;Lecturer CSE&rdquo; with a job alert; the careers pages of your watchlist; LinkedIn alerts.</p></div>
          <div><b>Every month</b><p className="text-slate-600">All tier 1–2 career pages below; the Friday Prothom Alo and Daily Star job pages.</p></div>
          <div><b>Dec–Feb (Spring intake)</b><p className="text-slate-600">Peak season: check weekly, keep CV and teaching statement ready to send within a day.</p></div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {portals.map((u) => (
            <a key={u.id} href={u.careerPortal} target="_blank" rel="noreferrer" className="rounded-full bg-indigo-50 px-3 py-1 text-xs text-indigo-800 hover:bg-indigo-100">{u.acronym} ↗</a>
          ))}
        </div>
      </Card>
    </div>
  );
}
