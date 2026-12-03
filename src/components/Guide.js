"use client";

import { useState } from "react";
import { useLang } from "./LangProvider";
import { Card, PageHeader } from "./ui";

const faqs = {
  lecturer: [
    ["How do private universities usually advertise lecturer jobs?", "On their own career page, bdjobs.com, Friday newspapers (Prothom Alo, Daily Star) and LinkedIn. The Universities page lists the channels per university; the Jobs page lists open posts and recent history."],
    ["When do they hire?", "Mostly before the Spring intake (Oct–Dec), before Summer (Mar–May) and before Fall (Jul–Aug). Dec–Feb is the busiest time right now."],
    ["What is the usual selection process?", "CV screening, a written test (core CSE subjects), a demo class of 10–15 minutes and an interview with the board. See the Prep page for atomic topics and sample questions."],
    ["What does a lecturer earn?", "Reported figures range from about ৳33k to ৳105k a month. Tier 1 is ৳60–95k+, tier 2 ৳38–58k, tier 3 ৳25–40k. Figures without a source are estimates; probation pay is often lower."],
    ["I have no Master's yet. Is that a blocker?", "Not for tier 2–3 and many tier-1 lecturer posts. A BUET/KUET/RUET M.Sc. in progress helps a lot. See My fit."],
    ["Should I send an application when no post is open?", "Yes, to tier 1–2 departments: a short email with CV, papers and teaching statement to the department head or HR, then repeat when a circular appears."],
  ],
  masters: [
    ["When can I apply next?", "RUET Spring 2027 (~Mar–Apr), BUET October-2026 semester (~Apr–May 2027), KUET July 2027 (~mid-May), CUET July 2027 (~June). These are predictions from past cycles; the Masters page shows the confidence."],
    ["What does an M.Sc. cost?", "Roughly ৳35k–90k for the whole programme at these public universities (estimate). Confirm in each notice."],
    ["Can I study while working?", "BUET allows part-time with evening classes; KUET and others ask you to state full-time or part-time. Bring an NOC from your employer."],
    ["Does being a private-university graduate matter?", "BUET needs equivalence before final selection; keep your transcripts and syllabus ready. Your CGPA and papers are strong."],
    ["What do I study?", "Prep → Masters admission map and the 16-week plan."],
  ],
  site: [
    ["How do I update the data?", "Edit the JSON files in src/data (universities.json, jobs.json, masters.json, prep-lecturer.json, prep-masters.json, profile.json) and refresh. Change jobs.json weekly: update verifiedOn, add new posts, move expired ones to recentHistory."],
    ["Where is my progress saved?", "In your browser (localStorage): topic ticks, study plan, CV checklist, watchlist and language. Clearing browser data clears it."],
    ["How accurate are the dates?", "Past cycles come from official notices. Anything marked expected is a prediction. Always confirm on the official portal."],
  ],
};

export default function Guide() {
  const { t } = useLang();
  const [open, setOpen] = useState(null);
  const groups = [["lecturer", "For lecturer candidates"], ["masters", "For masters candidates"], ["site", "Using this site"]];
  return (
    <div className="space-y-6">
      <PageHeader title={t("guide")} subtitle="Short answers to the questions you are most likely to have." />
      {groups.map(([id, title]) => (
        <Card key={id} title={title}>
          <ul className="divide-y divide-slate-100">
            {faqs[id].map(([q, a]) => {
              const k = id + q;
              return (
                <li key={k} className="py-2">
                  <button className="w-full text-left font-medium" onClick={() => setOpen(open === k ? null : k)}>{open === k ? "▾" : "▸"} {q}</button>
                  {open === k && <p className="mt-1 pl-4 text-sm text-slate-700">{a}</p>}
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
    </div>
  );
}
