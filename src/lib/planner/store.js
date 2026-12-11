import { promises as fs } from "fs";
import path from "path";
import plan from "@/data/planner.json";

// Planner ticks live in src/data/planner-progress.json.
// On this computer the API writes that file directly. On Vercel (read-only disk) it commits the same
// file to GitHub through the contents API when GITHUB_TOKEN is set; Vercel's own repo variables give
// the owner, repo and branch, or set GITHUB_REPO ("owner/name") and GITHUB_BRANCH yourself.
export const ON_VERCEL = !!process.env.VERCEL;
export const FILE = path.join(/*turbopackIgnore: true*/ process.cwd(), "src", "data", "planner-progress.json");
const REPO_PATH = process.env.GITHUB_PROGRESS_PATH || "src/data/planner-progress.json";
const repo = () => process.env.GITHUB_REPO || (process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}` : "");
const branch = () => process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "main";
export const github = () => !!(process.env.GITHUB_TOKEN && repo());
export const mode = () => (!ON_VERCEL ? "file" : github() ? "github" : "readonly");

const EMPTY = { updatedAt: null, topics: {}, questions: {} };
const TOPICS = new Set(plan.subjects.flatMap((s) => s.topics.map((t) => t.id)));
const QUESTIONS = new Set(plan.subjects.flatMap((s) => s.topics.flatMap((t) => t.questions.map((q) => q.id))));
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Keep only ticks that belong to the current plan, with a date value.
export function clean(body) {
  const pick = (obj, allowed) => Object.fromEntries(Object.entries(obj && typeof obj === "object" ? obj : {}).filter(([k, v]) => allowed.has(k) && typeof v === "string" && DATE.test(v)));
  return { updatedAt: new Date().toISOString(), topics: pick(body?.topics, TOPICS), questions: pick(body?.questions, QUESTIONS) };
}

const gh = (url, init = {}) => fetch(`https://api.github.com/repos/${repo()}/contents/${REPO_PATH}${url}`, {
  ...init,
  cache: "no-store",
  headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", ...(init.headers || {}) },
});

async function ghRead() {
  const r = await gh(`?ref=${encodeURIComponent(branch())}`);
  if (r.status === 404) return { data: EMPTY, sha: undefined };
  if (!r.ok) throw new Error(`GitHub read failed (${r.status}).`);
  const j = await r.json();
  return { data: JSON.parse(Buffer.from(j.content, "base64").toString("utf8")), sha: j.sha };
}

export async function readProgress() {
  if (ON_VERCEL && github()) return (await ghRead()).data;
  try { return JSON.parse(await fs.readFile(FILE, "utf8")); } catch { return EMPTY; }
}

export async function writeProgress(data) {
  const text = JSON.stringify(data, null, 1) + "\n";
  if (!ON_VERCEL) { await fs.writeFile(FILE, text, "utf8"); return { where: "file", path: "src/data/planner-progress.json" }; }
  if (!github()) throw new Error("The live site cannot write files. Add GITHUB_TOKEN in Vercel → Settings → Environment Variables, then redeploy.");
  for (let attempt = 0; attempt < 2; attempt++) {
    const { sha } = await ghRead();
    const r = await gh("", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: `Planner progress ${data.updatedAt.slice(0, 16).replace("T", " ")} [planner]`, content: Buffer.from(text).toString("base64"), sha, branch: branch() }),
    });
    if (r.ok) return { where: "github", path: `${repo()}/${REPO_PATH}` };
    if (r.status !== 409 && r.status !== 422) throw new Error(`GitHub write failed (${r.status}): ${(await r.text()).slice(0, 200)}`);
  }
  throw new Error("GitHub kept reporting a conflict. Reload the page and save again.");
}
