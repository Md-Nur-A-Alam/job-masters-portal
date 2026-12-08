// Builds the Bank & Govt ICT section: content-bank/<topic>/q.json (compact rows) -> public/bank/<topic>.json,
// content-bank/archive.json -> public/bank/archive.json, and src/data/bank-index.json (counts, years).
// Row format in q.json: [question, [options], answerIndex, explanation, level(1-3), year?, exam?]
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "content-bank");
const out = path.join(root, "public", "bank");
fs.mkdirSync(out, { recursive: true });
const topics = JSON.parse(fs.readFileSync(path.join(src, "topics.json"), "utf8")).topics;
const index = { topics: {}, archive: { count: 0, years: {} }, total: 0 };
let bad = 0;
const fail = (m) => { console.error("BANK:", m); bad++; process.exitCode = 1; };

for (const t of topics) {
  const dir = path.join(src, t.id);
  const lecture = fs.existsSync(path.join(dir, "lecture.md"));
  const rows = [];
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => /^q.*\.json$/.test(x)).sort() : []) {
    try { rows.push(...JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))); } catch (e) { fail(`${t.id}/${f}: ${e.message}`); }
  }
  const seen = new Set();
  const qs = [];
  rows.forEach((r, i) => {
    const [q, options, answer, explain, level = 2, year, exam] = r;
    const id = `bk-${t.id}-${String(i + 1).padStart(4, "0")}`;
    if (!q || !Array.isArray(options) || options.length < 2 || !Number.isInteger(answer) || answer < 0 || answer >= options.length || !explain) return fail(`${id}: bad row`);
    if (new Set(options.map((o) => String(o).trim().toLowerCase())).size !== options.length) return fail(`${id}: duplicate options`);
    const key = (q.trim() + "|" + options.map((o) => String(o).trim()).sort().join("|")).toLowerCase();
    if (seen.has(key)) return fail(`${id}: duplicate question`);
    seen.add(key);
    qs.push({ id, type: "mcq", level, q, options, answer, explain, topic: t.id, ...(year ? { year } : {}), ...(exam ? { exam } : {}) });
  });
  fs.writeFileSync(path.join(out, `${t.id}.json`), JSON.stringify(qs));
  index.topics[t.id] = { lecture, questions: qs.length, levels: [1, 2, 3].map((l) => qs.filter((x) => x.level === l).length) };
  index.total += qs.length;
}

const ap = path.join(src, "archive.json");
if (fs.existsSync(ap)) {
  const arch = JSON.parse(fs.readFileSync(ap, "utf8"));
  arch.questions = arch.questions.map((x, i) => ({ id: `ar-${String(i + 1).padStart(4, "0")}`, type: "mcq", ...x }));
  for (const x of arch.questions) {
    if (!Number.isInteger(x.answer) || x.answer >= x.options.length || !x.explain) fail(`${x.id}: bad archive row`);
    index.archive.years[x.year] = (index.archive.years[x.year] || 0) + 1;
  }
  index.archive.count = arch.questions.length;
  fs.writeFileSync(path.join(out, "archive.json"), JSON.stringify(arch));
}
fs.writeFileSync(path.join(root, "src", "data", "bank-index.json"), JSON.stringify(index, null, 1) + "\n");
console.log(`bank: ${topics.length} topics, ${index.total} generated questions, ${index.archive.count} archive questions${bad ? `, ${bad} PROBLEMS` : ""}`);
