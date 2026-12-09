// Scans public/materials/<folder>/*.pdf and writes src/data/materials.json (folders, files, sizes).
// Optional labels come from public/materials/_meta.json. Run automatically before dev/build.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "public", "materials");
const metaPath = path.join(dir, "_meta.json");
const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, "utf8")) : {};
const pretty = (s) => s.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim().replace(/\b\w/g, (c) => c.toUpperCase());
const folders = [];
if (fs.existsSync(dir)) {
  for (const f of fs.readdirSync(dir).sort()) {
    const fd = path.join(dir, f);
    if (!fs.statSync(fd).isDirectory()) continue;
    const files = fs.readdirSync(fd).filter((n) => n.toLowerCase().endsWith(".pdf")).sort().map((n) => {
      const key = `${f}/${n}`;
      const o = meta.files?.[key] || {};
      const st = fs.statSync(path.join(fd, n));
      return {
        name: n,
        title: o.title || pretty(n.replace(/\.pdf$/i, "")),
        url: `/materials/${encodeURIComponent(f)}/${encodeURIComponent(n)}`,
        bytes: st.size,
        added: st.mtime.toISOString().slice(0, 10),
        source: o.source || meta.defaultSource || null,
      };
    });
    if (files.length) folders.push({ id: f, name: meta.folders?.[f] || { en: pretty(f), bn: pretty(f) }, files });
  }
}
const total = folders.reduce((a, f) => a + f.files.length, 0);
fs.writeFileSync(path.join(root, "src", "data", "materials.json"), JSON.stringify({ total, folders }, null, 1));
console.log(`materials: ${total} PDF(s) in ${folders.length} folder(s)`);
