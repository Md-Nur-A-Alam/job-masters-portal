// Builds src/data/planner.json from content-planner/*.md and checks every link.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "content-planner");
const cfg = JSON.parse(fs.readFileSync(path.join(dir, "_config.json"), "utf8"));
const topicList = JSON.parse(fs.readFileSync(path.join(root, "src/data/topic-list.json"), "utf8"));
const indexPath = path.join(root, "src/data/content-index.json");
const cindex = fs.existsSync(indexPath) ? JSON.parse(fs.readFileSync(indexPath, "utf8")) : {};
const bankPath = path.join(root, "src/data/bank-index.json");
const bank = fs.existsSync(bankPath) ? JSON.parse(fs.readFileSync(bankPath, "utf8")).topics || {} : {};

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const hash = (s) => { let h = 5381; for (const c of s) h = ((h << 5) + h + c.codePointAt(0)) >>> 0; return h.toString(36); };
const LEVEL = { "!": 1, "+": 2, "~": 3 };
const TYPES = { w: "Written", m: "Math / problem", c: "Code", v: "Viva", q: "MCQ fact" };
const learnTopics = new Map();
for (const s of topicList.subjects) for (const t of s.topics) learnTopics.set(`${s.id}/${slug(t.t)}`, { subject: s.name, title: t.t });
const errors = [];

function link(spec, where) {
  const [kind, ...rest] = spec.split(":");
  const arg = rest.join(":").trim();
  if (kind === "url") { const [href, label] = arg.split("|").map((x) => x.trim()); return [{ label: label || href, href, kind: "note" }]; }
  if (kind === "topics") {
    const s = topicList.subjects.find((x) => x.id === arg);
    if (!s) { errors.push(`${where}: unknown topics:${arg}`); return []; }
    return [{ label: `Syllabus map: ${s.name}`, href: `/topics/${arg}`, kind: "map" }];
  }
  if (kind === "bank") {
    if (!bank[arg]) { errors.push(`${where}: unknown bank:${arg}`); return []; }
    const name = arg.replace(/-/g, " ");
    return [{ label: `MCQ bank: ${name}`, href: `/bank/qbank?topic=${arg}`, kind: "mcq" }];
  }
  if (kind === "learn") {
    const t = learnTopics.get(arg);
    if (!t) { errors.push(`${where}: unknown learn:${arg}`); return []; }
    const c = cindex[arg] || {};
    const out = [{ label: `${c.lecture ? "Lecture" : "Topic page"}: ${t.title}`, href: `/learn/${arg}`, kind: c.lecture ? "lecture" : "topic" }];
    if (c.questions) out.push({ label: `Practice (${c.questions} Q)`, href: `/learn/${arg}/practice`, kind: "practice", quiz: arg });
    return out;
  }
  errors.push(`${where}: bad link ${spec}`);
  return [];
}

const files = fs.readdirSync(dir).filter((f) => /^\d+-.*\.md$/.test(f)).sort();
const subjects = [];
let day0 = new Date(`${cfg.start}T00:00:00Z`);
const iso = (d) => d.toISOString().slice(0, 10);
for (const f of files) {
  const lines = fs.readFileSync(path.join(dir, f), "utf8").split(/\r?\n/);
  let subj = null, day = 1, dayLabels = {}, topic = null;
  lines.forEach((raw, n) => {
    const line = raw.trim();
    const where = `${f}:${n + 1}`;
    if (!line) return;
    if (line.startsWith("# ")) {
      const [id, title, days] = line.slice(2).split("|").map((x) => x.trim());
      subj = { id, title, days: Number(days), links: [], topics: [] };
      return;
    }
    if (!subj) { errors.push(`${where}: content before '# id | title | days'`); return; }
    if (line.startsWith(">>")) { subj.links.push(...link(line.slice(2).trim(), where)); return; }
    if (line.startsWith("@")) { const m = line.match(/^@(\d+)\s*(.*)$/); day = Number(m[1]); dayLabels[day] = m[2] || ""; if (day > subj.days) errors.push(`${where}: day ${day} > ${subj.days}`); return; }
    if (LEVEL[line[0]] && line[1] === " ") {
      const [title, cover] = line.slice(2).split("::").map((x) => x.trim());
      const id = `${subj.id}/${slug(title)}`;
      if (subj.topics.some((t) => t.id === id)) errors.push(`${where}: duplicate topic ${id}`);
      topic = { id, title, cover: cover || "", level: LEVEL[line[0]], day, links: [], questions: [] };
      subj.topics.push(topic);
      return;
    }
    if (line.startsWith("> ")) { if (!topic) errors.push(`${where}: link before topic`); else topic.links.push(...link(line.slice(2).trim(), where)); return; }
    if (line.startsWith("? ")) {
      if (!topic) { errors.push(`${where}: question before topic`); return; }
      const m = line.slice(2).match(/^\[(\w)\]\s*(.*)$/);
      const type = m ? m[1] : "w";
      const text = m ? m[2] : line.slice(2);
      if (!TYPES[type]) errors.push(`${where}: unknown question type ${type}`);
      topic.questions.push({ id: `${topic.id}#${hash(text)}`, type, q: text });
      return;
    }
    errors.push(`${where}: cannot read line: ${line.slice(0, 60)}`);
  });
  if (!subj) continue;
  const start = new Date(day0);
  const end = new Date(day0); end.setUTCDate(end.getUTCDate() + subj.days - 1);
  subj.start = iso(start); subj.end = iso(end);
  subj.dayList = Array.from({ length: subj.days }, (_, k) => { const d = new Date(start); d.setUTCDate(d.getUTCDate() + k); return { n: k + 1, date: iso(d), label: dayLabels[k + 1] || "" }; });
  day0 = new Date(end); day0.setUTCDate(day0.getUTCDate() + 1);
  subjects.push(subj);
}
const last = subjects[subjects.length - 1];
const plan = { title: cfg.title, start: cfg.start, end: last?.end, types: TYPES, subjects };
const tq = subjects.reduce((a, s) => a + s.topics.reduce((b, t) => b + t.questions.length, 0), 0);
const tt = subjects.reduce((a, s) => a + s.topics.length, 0);
fs.writeFileSync(path.join(root, "src/data/planner.json"), JSON.stringify(plan, null, 1));
const progPath = path.join(root, "src/data/planner-progress.json");
if (!fs.existsSync(progPath)) fs.writeFileSync(progPath, JSON.stringify({ updatedAt: null, topics: {}, questions: {} }, null, 1) + "\n");
console.log(`planner: ${subjects.length} subjects, ${tt} topics, ${tq} questions, ${cfg.start} → ${last?.end}`);
if (errors.length) { console.error(errors.join("\n")); process.exitCode = 1; }
