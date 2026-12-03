import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import os from "os";

// Vercel (and similar hosts) run on a read-only disk: settings there live in /tmp and do not last.
export const ON_VERCEL = !!process.env.VERCEL;

// Server-only storage for the assistant. Locally it lives in <project>/.assistant (git-ignored) so API keys never leave this machine.
const ROOT = ON_VERCEL ? path.join(os.tmpdir(), "cse-pathway-assistant") : path.join(/*turbopackIgnore: true*/ process.cwd(), ".assistant");
const SETTINGS = path.join(ROOT, "settings.json");
export const DATA_DIR = path.join(process.cwd(), "src", "data");

async function readJson(file, fallback) {
  try { return JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ file, "utf8")); } catch { return fallback; }
}
async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(value, null, 2) + "\n", "utf8");
}

const EMPTY = { profiles: [], activeId: null, prompts: {}, log: [], envOverrides: {} };

// Accounts from environment variables: GEMINI_API_KEY_1.._9 (+ _MODEL_n, _LABEL_n), or a single GEMINI_API_KEY.
function envProfiles() {
  const out = [];
  const add = (n, key, model, label) => key && out.push({ id: `env-${n}`, label: label || `Account ${n} (env)`, apiKey: key.trim(), model: model || "gemini-flash-lite-latest", fromEnv: true });
  for (let n = 1; n <= 9; n++) add(n, process.env[`GEMINI_API_KEY_${n}`], process.env[`GEMINI_MODEL_${n}`], process.env[`GEMINI_LABEL_${n}`]);
  if (!out.length) add(1, process.env.GEMINI_API_KEY, process.env.GEMINI_MODEL, "From environment");
  return out;
}

export async function getSettings() {
  const s = { ...EMPTY, ...(await readJson(SETTINGS, EMPTY)) };
  // Add env accounts that are not already saved (same key = same account).
  const known = new Set(s.profiles.map((p) => p.apiKey));
  const ov = s.envOverrides || {};
  s.profiles = [...s.profiles, ...envProfiles().filter((p) => !known.has(p.apiKey)).map((p) => ({ ...p, ...ov[p.id] }))];
  if (!s.profiles.some((p) => p.id === s.activeId)) {
    const n = process.env.GEMINI_ACTIVE;
    s.activeId = (n && s.profiles.find((p) => p.id === `env-${n}`)?.id) || s.profiles[0]?.id || null;
  }
  return s;
}
// Env accounts are never written to disk; they are re-read from the environment.
export const saveSettings = (s) => writeJson(SETTINGS, { ...s, profiles: s.profiles.filter((p) => !p.fromEnv) });

export async function activeProfile() {
  const s = await getSettings();
  return s.profiles.find((p) => p.id === s.activeId) || s.profiles[0] || null;
}

export const mask = (k = "") => (k.length > 8 ? `${k.slice(0, 4)}…${k.slice(-4)}` : "••••");
export const publicSettings = (s) => ({
  activeId: s.activeId,
  profiles: s.profiles.map(({ apiKey, ...p }) => ({ ...p, keyPreview: mask(apiKey) })),
  prompts: s.prompts,
  log: (s.log || []).slice(-30).reverse(),
});
export const newId = () => crypto.randomBytes(6).toString("hex");

export async function addLog(entry) {
  const s = await getSettings();
  s.log = [...(s.log || []), { at: new Date().toISOString(), ...entry }].slice(-100);
  await saveSettings(s);
}

// Pending proposals wait here until the user presses Apply.
export const savePending = (task, value) => writeJson(path.join(ROOT, "pending", `${task}.json`), value);
export const readPending = (task) => readJson(path.join(ROOT, "pending", `${task}.json`), null);
export const clearPending = (task) => fs.rm(path.join(ROOT, "pending", `${task}.json`), { force: true });

export async function readData(file) {
  return readJson(path.join(DATA_DIR, file), null);
}
// Writes a data file after copying the old version to .assistant/backups.
export async function writeDataWithBackup(file, value) {
  if (ON_VERCEL) throw new Error("The deployed site cannot change its data files. Run the update on your computer (npm run dev), apply it there, then push; Vercel redeploys with the new data.");
  const src = path.join(DATA_DIR, file);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  await fs.mkdir(path.join(ROOT, "backups"), { recursive: true });
  await fs.copyFile(src, path.join(ROOT, "backups", `${stamp}-${file}`)).catch(() => {});
  await fs.writeFile(src, JSON.stringify(value, null, 2) + "\n", "utf8");
}

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]", "::1"];
export function isLocal(request) {
  if (ON_VERCEL) return false;
  const host = (request.headers.get("host") || "").split(":")[0];
  return LOCAL_HOSTS.includes(host) || host.endsWith(".localhost");
}

// Remote use needs ASSISTANT_PASSWORD. After login the browser keeps a signed cookie (30 days).
export const AUTH_COOKIE = "cp_assistant";
export const authToken = (password) => crypto.createHmac("sha256", password).update("cse-pathway-assistant-v1").digest("hex");
const readCookie = (request, name) =>
  (request.headers.get("cookie") || "").split(/;\s*/).map((c) => c.split("=")).find(([k]) => k === name)?.[1] || "";

export function sameSecret(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function isAuthed(request) {
  if (isLocal(request)) return true;
  const pw = process.env.ASSISTANT_PASSWORD;
  return !!pw && sameSecret(readCookie(request, AUTH_COOKIE), authToken(pw));
}

// Returns a 401 response when the request may not use the assistant, else null.
export function guard(request) {
  if (isAuthed(request)) return null;
  const configured = !!process.env.ASSISTANT_PASSWORD;
  return Response.json(
    { error: configured ? "Enter the assistant password to continue." : "Remote use is off: set ASSISTANT_PASSWORD in the host's environment variables.", needLogin: true, configured },
    { status: 401 },
  );
}
