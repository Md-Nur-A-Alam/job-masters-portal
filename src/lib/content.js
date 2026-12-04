import { promises as fs } from "fs";
import path from "path";
import topicList from "@/data/topic-list.json";
import { slug } from "@/lib/slug";

// Lecture content lives in content/<subject>/<topic-slug>/{lecture.md, slides.md, questions.json}.
export const CONTENT_DIR = path.join(process.cwd(), "content");

export function findTopic(subjectId, topicSlug) {
  const subject = topicList.subjects.find((s) => s.id === subjectId);
  const index = subject?.topics.findIndex((t) => slug(t.t) === topicSlug) ?? -1;
  if (!subject || index < 0) return null;
  return { subject, topic: subject.topics[index], index, prev: subject.topics[index - 1] || null, next: subject.topics[index + 1] || null };
}

async function read(file) {
  try { return await fs.readFile(/*turbopackIgnore: true*/ file, "utf8"); } catch { return null; }
}

export async function loadTopic(subjectId, topicSlug) {
  const dir = path.join(/*turbopackIgnore: true*/ CONTENT_DIR, subjectId, topicSlug);
  const [lecture, slides, q] = await Promise.all([read(path.join(dir, "lecture.md")), read(path.join(dir, "slides.md")), read(path.join(dir, "questions.json"))]);
  let questions = [];
  try { questions = q ? JSON.parse(q) : []; } catch { questions = []; }
  return { lecture, slides, questions };
}

// "---" on its own line separates slides; a line starting "Note:" begins the speaker notes.
export function parseSlides(md) {
  if (!md) return [];
  return md.split(/^\s*---\s*$/m).map((raw) => raw.trim()).filter(Boolean).map((raw) => {
    const i = raw.search(/^Note:/m);
    return { body: i < 0 ? raw : raw.slice(0, i).trim(), notes: i < 0 ? "" : raw.slice(i + 5).trim() };
  });
}

export const allTopicParams = () => topicList.subjects.flatMap((s) => s.topics.map((t) => ({ subject: s.id, topic: slug(t.t) })));
