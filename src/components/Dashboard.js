"use client";

import Link from "next/link";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import universities from "@/data/universities.json";
import jobsData from "@/data/jobs.json";
import masters from "@/data/masters.json";
import { useLang } from "./LangProvider";
import { Badge, Card, ExtLink, Kpi } from "./ui";
import Image from "next/image";
import BankProgress from "./bank/BankProgress";
import { ArrowRight, Briefcase, Building2, CalendarClock, GraduationCap, ListChecks, Wallet } from "lucide-react";
import { MONTH_LABELS, daysBetween, fmt, parseWindow, taka, toDate, useToday, windowMonths } from "@/lib/dates";

const COLORS = ["#134a8c", "#ff6a00", "#1f5aa3", "#ff9a52", "#4a7cbd", "#c64600", "#7fa6d6", "#0a2d5c"];

function median(a) {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
}

export default function Dashboard() {
  const { t, lang } = useLang();
  const today = useToday();
  const cse = universities.filter((u) => u.hasCSE);
  const withPortal = cse.filter((u) => u.careerPortal);

  // Salary by tier: use the reported figure, else the midpoint of the estimated range.
  const mid = (u) => u.salary?.reported ?? (u.salary?.estimatedRange ? Math.round((u.salary.estimatedRange[0] + u.salary.estimatedRange[1]) / 2) : null);
  const tierData = [1, 2, 3].map((tier) => {
    const vals = cse.filter((u) => u.tier === tier).map(mid).filter(Boolean);
    return { name: `Tier ${tier}`, median: median(vals), count: vals.length };
  });

  const divisionData = Object.entries(
    cse.reduce((acc, u) => ({ ...acc, [u.division || "Other"]: (acc[u.division || "Other"] || 0) + 1 }), {})
  )
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // Hiring-month heat: how many CSE universities usually recruit in each month.
  const monthCounts = Array(12).fill(0);
  cse.forEach((u) => {
    const set = new Set();
    (u.likelyWindows || []).forEach((w) => windowMonths(w).forEach((m) => set.add(m)));
    set.forEach((m) => monthCounts[m]++);
  });
  const maxMonth = Math.max(...monthCounts, 1);
  const nowMonth = today ? today.getMonth() : -1;

  // Upcoming timeline: job deadlines + masters windows (next 120 days, plus open posts).
  const events = [];
  jobsData.jobs.forEach((j) => {
    if (j.deadline) events.push({ date: toDate(j.deadline), kind: "job", label: `${j.university}: ${j.title}`, url: j.url });
  });
  masters.universities.forEach((m) =>
    m.nextExpected.forEach((n) => {
      const w = parseWindow(n.window);
      events.push({ date: w.start, end: w.end, kind: "masters", label: `${m.acronym} ${n.semester} (expected)`, url: m.portal, conf: n.confidence });
    })
  );
  events.sort((a, b) => a.date - b.date);
  const upcoming = today ? events.filter((e) => daysBetween(today, e.end || e.date) >= -1) : [];

  const openCount = today
    ? jobsData.jobs.filter((j) => !j.deadline || daysBetween(today, toDate(j.deadline)) >= 0).length
    : jobsData.jobs.length;
  const nextMasters = upcoming.find((e) => e.kind === "masters");

  return (
    <div className="space-y-6">
      <section className="brand-gradient glossy relative overflow-hidden rounded-[2rem] p-6 text-white shadow-2xl shadow-navy-900/30 sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-orange-500/35 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" aria-hidden />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-widest text-orange-200 ring-1 ring-white/20">{t("tagline")}</span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{t("heroTitle")}</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">{t("heroSub")}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/topics" className="accent-gradient inline-flex min-h-11 items-center gap-2 rounded-xl px-5 text-sm font-bold text-white shadow-lg shadow-orange-600/30 transition hover:-translate-y-0.5">
                <ListChecks size={18} aria-hidden /> {t("getStarted")}
              </Link>
              <Link href="/jobs" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/15 px-5 text-sm font-bold ring-1 ring-white/30 backdrop-blur transition hover:bg-white/25">
                {t("seeJobs")} <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
            <p className="mt-5 text-xs text-white/60">{jobsData.note}</p>
          </div>
          <div className="hidden justify-center lg:flex">
            <div className="rounded-[2rem] bg-white/95 p-6 shadow-2xl ring-1 ring-white/40 [animation:fade-up_700ms_ease-out_both]">
              <Image src="/brand/mark.png" alt="" width={480} height={288} className="h-auto w-72" priority />
            </div>
          </div>
        </div>
      </section>

      <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-5">
        <Kpi icon={Building2} label="Private universities with CSE" value={cse.length} sub={`of ${universities.length} listed`} />
        <Kpi icon={Briefcase} label="With a careers page" value={withPortal.length} tone="emerald" sub="portals to bookmark" />
        <Kpi icon={CalendarClock} label={t("openJobs")} value={openCount} tone="amber" sub="CSE / related, today" />
        <Kpi
          icon={GraduationCap}
          label="Next M.Sc. window"
          value={nextMasters ? nextMasters.label.split(" ")[0] : "—"}
          tone="rose"
          sub={nextMasters ? `${fmt(nextMasters.date, lang)}${today ? ` · in ${daysBetween(today, nextMasters.date)}d` : ""}` : ""}
        />
        <Kpi icon={Wallet} label="Salary reports" value={cse.filter((u) => u.salary?.reported).length} tone="sky" sub="others estimated" />
      </div>

      <BankProgress />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card title="Upcoming timeline" className="lg:col-span-3">
          {!today ? (
            <p className="text-sm text-slate-500">Loading…</p>
          ) : (
            <ol className="space-y-2">
              {upcoming.map((e, i) => {
                const d = daysBetween(today, e.date);
                const urgent = e.kind === "job" && d <= 7;
                return (
                  <li key={i} className="flex items-start gap-3 rounded-lg border border-slate-100 p-2 text-sm">
                    <div className="w-24 shrink-0 text-xs text-slate-500">
                      {fmt(e.date, lang)}
                      {e.end && e.end - e.date > 0 && <div>→ {fmt(e.end, lang)}</div>}
                    </div>
                    <div className="flex-1">
                      <ExtLink href={e.url}>{e.label}</ExtLink>
                      <div className="mt-0.5 flex flex-wrap gap-1">
                        <Badge tone={e.kind === "job" ? "amber" : "indigo"}>{e.kind === "job" ? "Job deadline" : "M.Sc. window"}</Badge>
                        {e.conf && <Badge>confidence: {e.conf}</Badge>}
                        {e.kind === "job" && <Badge tone={urgent ? "rose" : "emerald"}>{d < 0 ? t("closed") : d === 0 ? t("closesToday") : `${d} ${t("daysLeft")}`}</Badge>}
                        {e.kind === "masters" && d > 0 && <Badge>in {d} days</Badge>}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>

        <Card title="Typical recruiting calendar (generic pattern, all CSE universities)" className="lg:col-span-2">
          <div className="grid grid-cols-4 gap-2">
            {monthCounts.map((c, m) => (
              <div
                key={m}
                className={`rounded-lg p-2 text-center ${m === nowMonth ? "ring-2 ring-orange-500" : ""}`}
                style={{ background: `rgba(19,74,140,${0.1 + (c / maxMonth) * 0.8})`, color: c / maxMonth > 0.5 ? "white" : "var(--color-slate-800)" }}
              >
                <div className="text-xs">{MONTH_LABELS[m]}</div>
                <div className="text-lg font-bold">{c}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            This is the generic Bangladeshi semester pattern (Oct–Dec for Spring, Mar–May for Summer, Jul–Aug for Fall), not measured per university, so every university shows the same months. Late Spring posts do appear in Jan–Feb, so keep checking weekly through February.
          </p>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Typical lecturer salary by tier (৳/month, median)">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tierData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(v) => taka(v)} />
                <Bar dataKey="median" radius={[6, 6, 0, 0]}>
                  {tierData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-500">Reported pay where known, otherwise the midpoint of our estimated range.</p>
        </Card>

        <Card title="Universities by division">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={divisionData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={80} />
                <Tooltip />
                <Bar dataKey="value" name="Universities" radius={[0, 6, 6, 0]}>
                  {divisionData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="Start here">
        <div className="grid gap-3 text-sm md:grid-cols-3">
          <Link href="/jobs" className="lift rounded-2xl bg-orange-50 p-4 ring-1 ring-orange-200"><b>Jobs</b><br />Open posts with countdowns and a weekly check list.</Link>
          <Link href="/masters" className="lift rounded-2xl bg-navy-50 p-4 ring-1 ring-navy-200"><b>Masters</b><br />BUET, KUET, CUET, RUET dates, cost and eligibility.</Link>
          <Link href="/prep" className="lift rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200"><b>Prep</b><br />Atomic topic maps, questions and a study plan.</Link>
        </div>
      </Card>
    </div>
  );
}
