import { addLog, getSettings, readData, savePending } from "./store";
import { DEFAULT_PROMPTS, fill } from "./prompts";
import { extractJson, generate } from "./gemini";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (d) => d == null || DATE.test(d);
const isUrl = (u) => typeof u === "string" && /^https?:\/\//.test(u);
export const today = () => new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10); // Bangladesh time (UTC+6)

export async function promptText(name) {
  const s = await getSettings();
  return s.prompts?.[name] || DEFAULT_PROMPTS[name].text;
}

export async function siteContext() {
  const [jobs, masters, profile] = await Promise.all([readData("jobs.json"), readData("masters.json"), readData("profile.json")]);
  const context = [
    `Open lecturer posts tracked (checked ${jobs.verifiedOn}):`,
    ...jobs.jobs.map((j) => `- ${j.university}: ${j.title}, deadline ${j.deadline || "not stated"} (${j.url})`),
    `M.Sc. windows (checked ${masters.verifiedOn}):`,
    ...masters.universities.map((u) => `- ${u.acronym}: ${u.nextExpected.map((n) => `${n.semester} ${n.window} (${n.confidence})`).join("; ")}`),
  ].join("\n");
  const p = profile;
  const prof = `${p.name}. ${p.headline}. ${p.degree?.name}, ${p.degree?.institution}, CGPA ${p.degree?.cgpa}/${p.degree?.scale} (${p.degree?.rank}). Master's: ${p.hasMasters ? "yes" : "not yet"}. Publications: ${(p.publications || []).map((x) => `${x.title} (${x.venue}, ${x.status})`).join("; ")}.`;
  return { context, profile: prof };
}

// ---------- Task definitions: what slice of data to send, and how to merge the answer ----------

export const TASKS = {
  jobs: {
    file: "jobs.json",
    current: (d) => JSON.stringify(d.jobs.map(({ applicationStatus, ...j }) => j), null, 1),
    merge(d, out) {
      if (!Array.isArray(out.jobs)) throw new Error("Answer has no jobs array.");
      const t = today();
      const changes = [];
      const fresh = out.jobs.filter((j) => j.university && j.title && isUrl(j.url) && isDate(j.deadline) && isDate(j.posted) && (!j.deadline || j.deadline >= t));
      const dropped = out.jobs.length - fresh.length;
      const byId = new Map(d.jobs.map((j) => [j.id, j]));
      const sameAs = (a, b) => a.id === b.id || (a.university === b.university && a.title === b.title && a.deadline === b.deadline);
      const nextJobs = [];
      for (const j of fresh) {
        const old = d.jobs.find((o) => sameAs(o, j));
        const merged = { ...(old || {}), ...j, id: old?.id || j.id, universityId: old?.universityId ?? j.universityId ?? null };
        if (old?.applicationStatus) merged.applicationStatus = old.applicationStatus;
        nextJobs.push(merged);
        if (!old) changes.push({ type: "added", label: `${j.university}: ${j.title}`, detail: `deadline ${j.deadline || "not stated"}`, url: j.url });
        else if (old.deadline !== j.deadline || old.url !== j.url) changes.push({ type: "updated", label: `${j.university}: ${j.title}`, detail: `deadline ${old.deadline || "—"} → ${j.deadline || "—"}`, url: j.url });
      }
      // Existing posts that were not confirmed: keep if still open, else move to history.
      const history = [...(d.recentHistory || [])];
      for (const o of d.jobs) {
        if (nextJobs.some((n) => sameAs(o, n))) continue;
        if (o.deadline && o.deadline < t) {
          history.unshift({ university: o.university, title: o.title, posted: o.posted, deadline: o.deadline, url: o.url, ...(o.applicationStatus ? { applicationStatus: o.applicationStatus } : {}) });
          changes.push({ type: "expired", label: `${o.university}: ${o.title}`, detail: `closed ${o.deadline}, moved to history` });
        } else {
          nextJobs.push(o);
          changes.push({ type: "kept", label: `${o.university}: ${o.title}`, detail: "not re-confirmed today; kept because it has not closed" });
        }
      }
      if (dropped) changes.push({ type: "skipped", label: `${dropped} result(s) ignored`, detail: "closed, missing a link, or bad date format" });
      nextJobs.sort((a, b) => (a.deadline || "9999").localeCompare(b.deadline || "9999"));
      return { next: { ...d, verifiedOn: t, note: out.note || d.note, jobs: nextJobs, recentHistory: history.slice(0, 40) }, changes };
    },
  },

  masters: {
    file: "masters.json",
    current: (d) => JSON.stringify(d.universities.map(({ id, acronym, portal, nextExpected, pastCycles }) => ({ id, acronym, portal, nextExpected, pastCycles })), null, 1),
    merge(d, out) {
      if (!Array.isArray(out.universities)) throw new Error("Answer has no universities array.");
      const changes = [];
      const unis = d.universities.map((u) => {
        const o = out.universities.find((x) => x.id === u.id);
        if (!o) return u;
        const n = { ...u };
        const okWin = (w) => typeof w?.window === "string" && w.window.split("/").every((x) => DATE.test(x)) && w.semester;
        if (Array.isArray(o.nextExpected) && o.nextExpected.every(okWin) && o.nextExpected.length) {
          const before = u.nextExpected.map((x) => `${x.semester} ${x.window}`).join("; ");
          const after = o.nextExpected.map((x) => `${x.semester} ${x.window}`).join("; ");
          if (before !== after) changes.push({ type: "updated", label: `${u.acronym} next window`, detail: `${before} → ${after}` });
          n.nextExpected = o.nextExpected.map(({ semester, window, confidence, basis }) => ({ semester, window, confidence: ["high", "medium", "low"].includes(confidence) ? confidence : "low", basis: basis || "" }));
        }
        for (const c of o.newPastCycles || []) {
          if (!c.semester || !isDate(c.applyFrom) || !isDate(c.applyTo) || u.pastCycles.some((p) => p.semester === c.semester)) continue;
          n.pastCycles = [...n.pastCycles, c];
          changes.push({ type: "added", label: `${u.acronym} ${c.semester} circular`, detail: `${c.applyFrom} → ${c.applyTo}` });
        }
        if (isUrl(o.portal) && o.portal !== u.portal) {
          changes.push({ type: "updated", label: `${u.acronym} portal`, detail: `${u.portal} → ${o.portal}`, url: o.portal });
          n.portal = o.portal;
        }
        return n;
      });
      return { next: { ...d, verifiedOn: today(), universities: unis }, changes };
    },
  },

  portals: {
    file: "universities.json",
    batch: 15,
    pick(d) {
      // Oldest-checked first, universities without a careers page before others.
      return d
        .filter((u) => u.hasCSE)
        .sort((a, b) => (a.portalCheckedOn || "").localeCompare(b.portalCheckedOn || "") || !!a.careerPortal - !!b.careerPortal)
        .slice(0, this.batch);
    },
    current(d) {
      return JSON.stringify(this.pick(d).map((u) => ({ id: u.id, name: u.name, website: u.website, careerPortal: u.careerPortal, salaryReported: u.salary?.reported ?? null })), null, 1);
    },
    merge(d, out) {
      if (!Array.isArray(out.universities)) throw new Error("Answer has no universities array.");
      const changes = [];
      const asked = new Set(this.pick(d).map((u) => u.id));
      const next = d.map((u) => {
        if (!asked.has(u.id)) return u;
        const o = out.universities.find((x) => x.id === u.id);
        const n = { ...u, portalCheckedOn: today() };
        if (!o) return n;
        if ((isUrl(o.careerPortal) || o.careerPortal === null) && o.careerPortal !== u.careerPortal) {
          changes.push({ type: "updated", label: `${u.acronym || u.name} careers page`, detail: `${u.careerPortal || "none"} → ${o.careerPortal || "none"}`, url: o.careerPortal || undefined });
          n.careerPortal = o.careerPortal;
        }
        if (Array.isArray(o.circularChannels) && o.circularChannels.length) n.circularChannels = o.circularChannels.slice(0, 6);
        if (Number.isFinite(o.salaryReported) && o.salaryReported > 10000 && o.salaryReported < 400000 && o.salaryReported !== u.salary?.reported) {
          changes.push({ type: "updated", label: `${u.acronym || u.name} salary`, detail: `${u.salary?.reported ?? "—"} → ${o.salaryReported} (${o.salarySource || "source not given"})` });
          n.salary = { ...(u.salary || {}), reported: o.salaryReported, reportedUpdated: today().slice(0, 7), source: o.salarySource || u.salary?.source };
        }
        return n;
      });
      changes.push({ type: "kept", label: `${asked.size} universities checked`, detail: "next run continues with the next batch" });
      return { next, changes };
    },
  },
};

export const TASK_NAMES = Object.keys(TASKS);

// Runs one update task and stores the reviewed proposal; nothing is written to the database until Apply.
export async function runTask(name, profile) {
  const task = TASKS[name];
  if (!task) throw new Error(`Unknown task ${name}`);
  const data = await readData(task.file);
  const t = today();
  const prompt = fill(await promptText(name), { today: t, year: t.slice(0, 4), current: task.current(data) });
  const started = Date.now();
  const res = await generate({ apiKey: profile.apiKey, model: profile.model, contents: [{ role: "user", parts: [{ text: prompt }] }], search: true, temperature: 0.1 });
  const out = extractJson(res.text);
  const { next, changes } = task.merge(data, out);
  const proposal = { task: name, file: task.file, createdAt: new Date().toISOString(), model: profile.model, note: out.note || "", changes, sources: res.sources, queries: res.queries, seconds: Math.round((Date.now() - started) / 1000), next };
  await savePending(name, proposal);
  await addLog({ kind: "update-proposed", task: name, model: profile.model, changes: changes.filter((c) => c.type === "added" || c.type === "updated" || c.type === "expired").length });
  return proposal;
}
