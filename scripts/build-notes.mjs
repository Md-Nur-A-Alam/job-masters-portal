// Builds src/data/notes.json from content-notes/*.md (plain notes of the scanned PDFs).
// "@@page N" lines mark where book page N starts; "## " headings make the contents list.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "content-notes");
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const notes = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
  const id = f.replace(/\.md$/, "");
  const text = fs.readFileSync(path.join(dir, f), "utf8").replace(/\r\n/g, "\n");
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  const meta = Object.fromEntries((fm?.[1] || "").split("\n").map((l) => l.split(/:\s(.*)/s)).filter((p) => p[1]).map(([k, v]) => [k.trim(), v.trim()]));
  const body = fm ? text.slice(fm[0].length) : text;
  const pages = [];
  let cur = null;
  let inCode = false;
  for (const line of body.split("\n")) {
    const m = line.match(/^@@page\s+(\d+)\s*$/);
    if (m) {
      // A page break inside a code block: close the fence here and reopen it on the new page.
      if (cur && inCode) cur.lines.push("```");
      cur = { page: Number(m[1]), lines: inCode ? ["```sql"] : [] };
      pages.push(cur);
      continue;
    }
    if (line.startsWith("```")) inCode = !inCode;
    if (!cur) { cur = { page: null, lines: [] }; pages.push(cur); }
    cur.lines.push(line);
  }
  const toc = [];
  const out = pages.map((p) => {
    let code = false;
    for (const l of p.lines) {
      if (l.startsWith("```")) code = !code;
      else if (!code && l.startsWith("## ")) toc.push({ title: l.slice(3).trim(), id: slug(l.slice(3).trim()), page: p.page });
    }
    return { page: p.page, md: p.lines.join("\n").trim() };
  }).filter((p) => p.md || p.page);
  notes[id] = { id, ...meta, pages: out, toc };
  console.log(`notes: ${id} — ${out.length} pages, ${toc.length} sections`);
}
fs.writeFileSync(path.join(root, "src/data/notes.json"), JSON.stringify(notes));
