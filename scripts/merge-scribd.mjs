// Merges transcribed rows (jsonl) into content-bank/archive.json. Row: [year, exam, qno, topic, q, options, answerIdx, explain, level]
import fs from "fs";
const [, , file, name = "Scribd: Bangladesh Bank AD (ICT) Previous Question 2011-2025 (COMPACT IT Job Solution)", url = "https://www.scribd.com/document/1061604392/Bangladesh-Bank-AD-ICT-Previous-Question-2011-to-2025"] = process.argv;
const ap = new URL("../content-bank/archive.json", import.meta.url);
const arch = JSON.parse(fs.readFileSync(ap, "utf8"));
const seen = new Set(arch.questions.map((x) => `${x.year}|${x.exam}|${x.n ?? ""}|${x.q}`));
let added = 0;
for (const line of fs.readFileSync(file, "utf8").split("\n").filter(Boolean)) {
  const [year, exam, n, topic, q, options, answer, explain, level] = JSON.parse(line);
  const key = `${year}|${exam}|${n}|${q}`;
  if (seen.has(key)) continue;
  arch.questions.push({ year, exam, n, topic, q, options, answer, explain, level, source: { name, url } });
  added++;
}
fs.writeFileSync(ap, JSON.stringify(arch, null, 1) + "\n");
console.log(`added ${added}, total ${arch.questions.length}`);
