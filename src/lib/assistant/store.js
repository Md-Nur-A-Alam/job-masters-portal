import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

// Server-only storage for the assistant. Lives in <project>/.assistant (git-ignored) so API keys never leave this machine.
const ROOT = path.join(process.cwd(), ".assistant");
const SETTINGS = path.join(ROOT, "settings.json");
export const DATA_DIR = path.join(process.cwd(), "src", "data");

async function readJson(file, fallback) {
  try { return JSON.parse(await fs.readFile(file, "utf8")); } catch { return fallback; }
}
async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(value, null, 2) + "\n", "utf8");
}

const EMPTY = { profiles: [], activeId: null, prompts: {}, log: [] };

export async function getSettings() {
  const s = { ...EMPTY, ...(await readJson(SETTINGS, EMPTY)) };
  // Allow a key from .env.local as a fallback profile.
  if (!s.profiles.length && process.env.GEMINI_API_KEY) {
    s.profiles = [{ id: "env", label: "From .env.local", apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || "gemini-flash-lite-latest" }];
    s.activeId = "env";
  }
  return s;
}
export const saveSettings = (s) => writeJson(SETTINGS, s);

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
  const src = path.join(DATA_DIR, file);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  await fs.mkdir(path.join(ROOT, "backups"), { recursive: true });
  await fs.copyFile(src, path.join(ROOT, "backups", `${stamp}-${file}`)).catch(() => {});
  await fs.writeFile(src, JSON.stringify(value, null, 2) + "\n", "utf8");
}

// The assistant can change files on disk, so it only answers requests from this computer.
export function isLocal(request) {
  const host = (request.headers.get("host") || "").split(":")[0];
  return ["localhost", "127.0.0.1", "[::1]", "::1"].includes(host) || host.endsWith(".localhost");
}
