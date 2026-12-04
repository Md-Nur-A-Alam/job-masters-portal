import { promises as fs } from "fs";
import path from "path";
import index from "@/data/content-index.json";
import topicList from "@/data/topic-list.json";
import { slug } from "@/lib/slug";
import { CONTENT_DIR } from "@/lib/content";

// GET ?topics=os/bankers-algorithm,... or ?subjects=os,dbms → every question of those topics, tagged with its topic.
export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const topics = (sp.get("topics") || "").split(",").filter(Boolean);
  const subjects = (sp.get("subjects") || "").split(",").filter(Boolean);
  const keys = Object.keys(index).filter((k) => index[k].questions && (topics.includes(k) || subjects.includes(k.split("/")[0]) || (!topics.length && !subjects.length)));
  const titles = Object.fromEntries(topicList.subjects.flatMap((s) => s.topics.map((t) => [`${s.id}/${slug(t.t)}`, { topic: t.t, subject: s.name, p: t.p }])));
  const out = [];
  await Promise.all(keys.map(async (k) => {
    try {
      const list = JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ path.join(CONTENT_DIR, k, "questions.json"), "utf8"));
      for (const q of list) out.push({ ...q, key: k, ...titles[k] });
    } catch { /* skip unreadable files */ }
  }));
  return Response.json({ questions: out });
}
