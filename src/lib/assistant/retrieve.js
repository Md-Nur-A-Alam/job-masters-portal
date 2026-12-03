import { promises as fs } from "fs";
import path from "path";
import { DATA_DIR } from "./store";

// Lightweight RAG: keyword (BM25) retrieval over every JSON file in src/data.
// The index is rebuilt automatically when any data file changes (e.g. after an assistant update).

const FILES = ["universities.json", "jobs.json", "masters.json", "topic-list.json", "prep-lecturer.json", "prep-masters.json", "profile.json"];

// Bangla words mapped to English terms used in the data, so Bangla questions still match.
const BN = {
  "বেতন": "salary pay taka", "স্যালারি": "salary", "বিশ্ববিদ্যালয়": "university", "ইউনিভার্সিটি": "university", "ভার্সিটি": "university",
  "চাকরি": "job lecturer circular", "চাকরির": "job lecturer circular", "সার্কুলার": "circular job", "নিয়োগ": "recruitment job circular", "লেকচারার": "lecturer",
  "ডেডলাইন": "deadline", "শেষ": "deadline", "তারিখ": "date deadline", "ভর্তি": "admission", "মাস্টার্স": "masters msc admission", "এমএসসি": "msc masters",
  "পরীক্ষা": "exam test written", "ভাইভা": "viva interview", "প্রশ্ন": "question", "টপিক": "topic", "সিলেবাস": "syllabus topic", "পড়া": "study plan", "পরিকল্পনা": "plan study",
  "প্রস্তুতি": "preparation prep", "ঢাকা": "dhaka", "চট্টগ্রাম": "chittagong chattogram", "রাজশাহী": "rajshahi", "খুলনা": "khulna", "সিলেট": "sylhet", "বরিশাল": "barishal", "রংপুর": "rangpur", "ময়মনসিংহ": "mymensingh",
  "খরচ": "cost fee", "ফি": "fee cost", "যোগ্যতা": "eligibility requirement", "আবেদন": "apply application", "ক্যারিয়ার": "career portal",
  "অপারেটিং": "operating os", "সিস্টেম": "system", "ডেটাবেস": "database dbms", "নেটওয়ার্ক": "network", "অ্যালগরিদম": "algorithm", "ডেটা": "data", "স্ট্রাকচার": "structure",
  "প্রোগ্রামিং": "programming", "ওওপি": "oop object oriented", "গণিত": "math", "ডিসক্রিট": "discrete", "মেশিন": "machine", "লার্নিং": "learning", "ডেমো": "demo class",
  "বুয়েট": "buet", "কুয়েট": "kuet", "চুয়েট": "cuet", "রুয়েট": "ruet", "ইউএপি": "uap", "ব্র্যাক": "bracu brac", "নর্থ সাউথ": "nsu north south",
  "ইস্ট ওয়েস্ট": "ewu east west", "ড্যাফোডিল": "diu daffodil", "আইইউবি": "iub", "এআইইউবি": "aiub", "ইউআইইউ": "uiu", "আহসানউল্লাহ": "aust ahsanullah", "কবে": "date deadline window", "সবচেয়ে বেশি": "highest ranking",
  "আমার": "my profile", "দুর্বলতা": "gap weakness", "সিভি": "cv", "টিয়ার": "tier", "পাবলিকেশন": "publication paper",
};
const STOP = new Set("the a an of in on at to for and or is are was were be what which who when where how do does did i me my you your it this that with from by as about can will any all list tell give show please than then there their them".split(" "));

const tokenize = (s) =>
  String(s || "")
    .toLowerCase()
    .split(/[^a-z0-9\u0980-\u09ff]+/)
    .filter((w) => w && !STOP.has(w))
    .map((w) => (/^[a-z]+$/.test(w) && w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w));

function expand(query) {
  query = String(query || "").normalize("NFC");
  const extra = [];
  for (const [bn, en] of Object.entries(BN)) if (query.includes(bn.normalize("NFC"))) extra.push(en);
  return tokenize(`${query} ${extra.join(" ")}`);
}

const taka = (n) => (n ? `৳${Number(n).toLocaleString("en-US")}` : "");

// ---------- Turn each data file into small, self-describing documents ----------
function buildDocs(d) {
  const docs = [];
  const add = (file, id, kind, title, text, boost = "") => docs.push({ ref: `${file}#${id}`, kind, title, text, boost: boost.toLowerCase() });

  for (const u of d["universities.json"] || []) {
    const s = u.salary || {};
    add("universities.json", u.id, "university", `${u.name} (${u.acronym || ""})`,
      [`${u.name} (${u.acronym || "—"}), ${u.city || ""}, ${u.division || ""} division. Tier ${u.tier ?? "?"}. CSE department: ${u.hasCSE ? "yes" : "no"}. Established ${u.established || "?"}.`,
       `Website: ${u.website || "—"}. Careers page: ${u.careerPortal || "none known"}${u.portalCheckedOn ? ` (checked ${u.portalCheckedOn})` : ""}.`,
       `Circulars appear on: ${(u.circularChannels || []).join(", ") || "—"}. Likely hiring months: ${(u.likelyWindows || []).join("; ") || "—"}.`,
       `Lecturer salary: ${s.reported ? `${taka(s.reported)}/month reported (${s.reportedUpdated || "date?"}; ${s.note || ""}; source: ${s.source || "?"})` : "no reported figure"}${s.estimatedRange ? `; estimated range ${taka(s.estimatedRange[0])}–${taka(s.estimatedRange[1])}` : ""}.`,
       u.notes ? `Notes: ${u.notes}` : ""].join(" "),
      `${u.acronym || ""} ${u.name} ${u.city || ""}`);
  }
  // Pre-computed rankings so "highest salary" style questions have an answer.
  const paid = (d["universities.json"] || []).filter((u) => u.hasCSE && u.salary?.reported).sort((a, b) => b.salary.reported - a.salary.reported);
  if (paid.length)
    add("universities.json", "salary-ranking", "summary", "Lecturer salary ranking (reported figures)",
      `Universities with a reported CSE lecturer salary, highest first: ${paid.map((u) => `${u.acronym || u.name} ${taka(u.salary.reported)} (tier ${u.tier})`).join("; ")}.`,
      "salary ranking highest lowest best pay compare");
  const tiers = [1, 2, 3].map((t) => `Tier ${t}: ${(d["universities.json"] || []).filter((u) => u.hasCSE && u.tier === t).map((u) => u.acronym || u.name).join(", ")}`);
  add("universities.json", "tier-list", "summary", "Universities by tier", tiers.join(". "), "tier list ranking top");

  const jobs = d["jobs.json"];
  if (jobs) {
    for (const j of jobs.jobs || [])
      add("jobs.json", j.id, "open job", `${j.university}: ${j.title}`,
        `OPEN POST (database checked ${jobs.verifiedOn}). ${j.university}: ${j.title}, ${j.department || ""}. ${j.employment || ""}. Posted ${j.posted || "?"}, deadline ${j.deadline || "not stated"}. Requirements: ${(j.requirements || []).join("; ")}. Salary: ${j.salary || "not stated"}. Link: ${j.url}. Source: ${j.source || ""}.${j.applicationStatus ? ` Your status: ${j.applicationStatus}.` : ""}`,
        `${j.university} open job circular lecturer deadline`);
    (jobs.recentHistory || []).forEach((h, i) =>
      add("jobs.json", `history-${i}`, "past circular", `${h.university}: ${h.title}`,
        `PAST (closed) circular: ${h.university}, ${h.title}. Posted ${h.posted || "?"}, deadline ${h.deadline || "?"}. ${h.url || ""}${h.applicationStatus ? ` Your status: ${h.applicationStatus}.` : ""}`,
        `${h.university} past history`));
    (jobs.aggregators || []).forEach((a, i) => add("jobs.json", `site-${i}`, "job site", a.name, `Job site to watch: ${a.name} (${a.url}). Tip: ${a.tip}`, "job site portal bdjobs"));
  }

  const ms = d["masters.json"];
  if (ms) {
    for (const u of ms.universities || [])
      add("masters.json", u.id, "masters admission", `${u.acronym} M.Sc. admission`,
        [`${u.name} (${u.acronym}), ${u.city}. Programme: ${u.program}. Intakes: ${(u.intakes || []).join(", ")}. Pattern: ${u.pattern}.`,
         `Next expected windows: ${(u.nextExpected || []).map((n) => `${n.semester}: ${n.window.replace("/", " to ")} (confidence ${n.confidence}; ${n.basis})`).join("; ")}.`,
         `Past cycles: ${(u.pastCycles || []).map((c) => `${c.semester}: ${c.applyFrom ? `${c.applyFrom} to ${c.applyTo}` : c.notice || ""}${c.exam ? `, exam ${c.exam}` : ""}`).join("; ")}.`,
         `Eligibility: ${(u.eligibility || []).join("; ")}. Selection: ${u.selection}. Seats: ${u.seats}. Duration: ${u.duration}. Application fee: ${u.applicationFee ? taka(u.applicationFee) : "see notice"}. Estimated total cost ${taka(u.costEstimate?.min)}–${taka(u.costEstimate?.max)} (${u.costEstimate?.basis || ""}). Funding: ${u.funding}. Tips: ${(u.tips || []).join("; ")}. Portal: ${u.portal}.`].join(" "),
        `${u.acronym} ${u.name} masters msc admission deadline window apply date intake`);
    if (ms.commonDocuments) add("masters.json", "documents", "masters documents", "Documents for M.Sc. admission", `Documents to prepare: ${ms.commonDocuments.join("; ")}.`, "documents papers admission");
  }

  for (const s of d["topic-list.json"]?.subjects || []) {
    add("topic-list.json", s.id, "subject", `${s.name} (${s.code})`,
      `Subject ${s.name} (${s.code}), weight ${s.weight} of the typical lecturer test. ${s.why} Topics: ${s.topics.map((t) => t.t).join("; ")}.`, `${s.name} ${s.code}`);
    for (const t of s.topics)
      add("topic-list.json", `${s.id}/${t.t}`, "topic", `${t.t} (${s.name})`,
        `Topic "${t.t}" in ${s.name}: priority ${["", "must", "should", "good to know"][t.p]}; question types ${t.k.join(", ")}; source ${t.s.map((x) => (x === "N" ? "your handwritten list" : "BAUST syllabus")).join(" + ")}. Subtopics: ${t.a.join("; ")}. Page: /topics/${s.id}.`,
        `${s.name} ${t.t}`);
  }

  for (const [file, label] of [["prep-lecturer.json", "lecturer test"], ["prep-masters.json", "M.Sc. entrance test"]]) {
    for (const seg of d[file]?.segments || [])
      for (const sub of seg.subjects)
        for (const t of sub.topics)
          add(file, `${sub.id}/${t.name}`, "practice", `${t.name} (${sub.name}, ${label})`,
            `Prep map for the ${label}: ${sub.name} → ${t.name}. Atoms: ${t.atoms.join("; ")}. Practice questions: ${t.questions.map((q) => `[${q.type}] ${q.q}`).join(" | ")}`,
            `${sub.name} ${t.name}`);
  }
  const pm = d["prep-masters.json"];
  if (pm) {
    for (const w of pm.studyPlan?.weeks || []) add("prep-masters.json", `week-${w.week}`, "study plan", `Study plan week ${w.week}`, `16-week plan, week ${w.week} starting ${w.from}: ${w.focus}. Tasks: ${w.tasks.join("; ")}.`, `study plan week ${w.week} schedule`);
    for (const e of pm.examFormats || []) add("prep-masters.json", `exam-${e.university}`, "exam format", `${e.university} M.Sc. exam format`, `${e.university} admission exam format: ${e.format} Focus: ${e.focus}.`, `${e.university} exam format masters`);
    for (const r of pm.resources || []) add("prep-masters.json", `res-${r.subject}`, "resources", `Books for ${r.subject}`, `Books and resources for ${r.subject}: ${r.items.join("; ")}.`, `${r.subject} book resource`);
  }

  const p = d["profile.json"];
  if (p) {
    add("profile.json", "summary", "profile", "Your profile",
      `${p.name}: ${p.headline}. ${p.degree?.name}, ${p.degree?.institution}, CGPA ${p.degree?.cgpa}/${p.degree?.scale}, ${p.degree?.rank}; ${p.degree?.honour || ""}. Master's: ${p.hasMasters ? "yes" : "not yet"}. Current role: ${typeof p.currentRole === "string" ? p.currentRole : JSON.stringify(p.currentRole)}. Publications: ${(p.publications || []).map((x) => `${x.title} (${x.venue}, ${x.status}, ${x.role})`).join("; ")}. Competitive programming: ${Object.values(p.competitive || {}).join("; ")}. Teaching: ${(p.teaching || []).join("; ")}. Can teach: ${(p.canTeachNow || []).join(", ")}.`,
      "my profile me cv qualification publication");
    add("profile.json", "gaps", "profile", "Your gaps and how to close them", (p.gaps || []).map((g) => `${g.item}: ${g.impact} Action: ${g.action}`).join(" | "), "gap weakness improve fix my");
    add("profile.json", "cv-checklist", "profile", "Your CV checklist", (p.cvChecklist || []).join("; "), "cv checklist resume my");
  }
  return docs;
}

// ---------- BM25 index with a cache keyed on file modification times ----------
let cache = { stamp: "", index: null };

async function loadIndex() {
  const stats = await Promise.all(FILES.map((f) => fs.stat(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ DATA_DIR, f)).then((s) => s.mtimeMs).catch(() => 0)));
  const stamp = stats.join("|");
  if (cache.stamp === stamp && cache.index) return cache.index;
  const data = {};
  await Promise.all(FILES.map(async (f) => { try { data[f] = JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ DATA_DIR, f), "utf8")); } catch {} }));
  const docs = buildDocs(data).map((doc) => {
    const toks = tokenize(`${doc.title} ${doc.text} ${doc.boost}`);
    const tf = new Map();
    toks.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
    return { ...doc, tf, len: toks.length, titleToks: new Set(tokenize(`${doc.title} ${doc.boost}`)) };
  });
  const df = new Map();
  docs.forEach((doc) => doc.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));
  const avg = docs.reduce((a, x) => a + x.len, 0) / Math.max(docs.length, 1);
  cache = { stamp, index: { docs, df, avg, N: docs.length } };
  return cache.index;
}

// Returns the best-matching documents for a question (and, optionally, recent chat turns for follow-ups).
export async function retrieve(query, { k = 14, history = "" } = {}) {
  const { docs, df, avg, N } = await loadIndex();
  const q = expand(query);
  const h = expand(history).filter((t) => !q.includes(t));
  if (!q.length && !h.length) return [];
  const k1 = 1.4, b = 0.7;
  const idf = (t) => Math.log(1 + (N - (df.get(t) || 0) + 0.5) / ((df.get(t) || 0) + 0.5));
  const scored = docs.map((doc) => {
    let s = 0;
    const termScore = (t) => {
      const f = doc.tf.get(t);
      if (!f) return 0;
      return idf(t) * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * doc.len) / avg))) + (doc.titleToks.has(t) ? idf(t) * 0.8 : 0);
    };
    for (const t of new Set(q)) s += termScore(t);
    for (const t of new Set(h)) s += termScore(t) * 0.35; // earlier turns count less
    return { doc, s };
  });
  scored.sort((a, b2) => b2.s - a.s);
  const top = scored.filter((x) => x.s > 0).slice(0, k);
  if (!top.length) return [];
  const cut = top[0].s * 0.18; // drop weak tail matches
  return top.filter((x) => x.s >= cut).map(({ doc, s }) => ({ ref: doc.ref, kind: doc.kind, title: doc.title, text: doc.text, score: Math.round(s * 10) / 10 }));
}

export async function indexSize() {
  return (await loadIndex()).N;
}
