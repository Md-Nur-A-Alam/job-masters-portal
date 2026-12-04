// Scans content/ and writes src/data/content-index.json: which topics have a lecture, slides and questions.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "content");
const out = {};
let words = 0, qs = 0;
if (fs.existsSync(dir)) {
  for (const subject of fs.readdirSync(dir)) {
    const sd = path.join(dir, subject);
    if (!fs.statSync(sd).isDirectory()) continue;
    for (const topic of fs.readdirSync(sd)) {
      const td = path.join(sd, topic);
      if (!fs.statSync(td).isDirectory()) continue;
      const has = (f) => fs.existsSync(path.join(td, f));
      const entry = { lecture: has("lecture.md"), slides: has("slides.md"), questions: 0, types: {} };
      if (entry.lecture) words += fs.readFileSync(path.join(td, "lecture.md"), "utf8").split(/\s+/).length;
      if (entry.slides) entry.slideCount = fs.readFileSync(path.join(td, "slides.md"), "utf8").split(/^\s*---\s*$/m).filter((s) => s.trim()).length;
      if (has("questions.json")) {
        try {
          const list = JSON.parse(fs.readFileSync(path.join(td, "questions.json"), "utf8"));
          entry.questions = list.length;
          for (const q of list) entry.types[q.type] = (entry.types[q.type] || 0) + 1;
          entry.ids = list.map((q) => q.id);
          qs += list.length;
        } catch (e) { console.error(`Bad JSON: ${subject}/${topic}/questions.json: ${e.message}`); process.exitCode = 1; }
      }
      // Full presentation decks built with the presentation skill live in public/decks/<subject>/<topic>.html
      entry.deck = fs.existsSync(path.join(root, "public", "decks", subject, `${topic}.html`));
      out[`${subject}/${topic}`] = entry;
    }
  }
}
fs.writeFileSync(path.join(root, "src", "data", "content-index.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`content index: ${Object.keys(out).length} topics, ${words.toLocaleString()} lecture words, ${qs} questions`);
