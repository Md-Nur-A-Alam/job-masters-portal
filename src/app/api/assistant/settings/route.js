import { DEFAULT_PROMPTS } from "@/lib/assistant/prompts";
import { getSettings, isLocal, newId, publicSettings, saveSettings } from "@/lib/assistant/store";

const forbidden = () => Response.json({ error: "The assistant only works on this computer (localhost)." }, { status: 403 });

export async function GET(request) {
  if (!isLocal(request)) return forbidden();
  const s = await getSettings();
  return Response.json({ ...publicSettings(s), defaults: Object.fromEntries(Object.entries(DEFAULT_PROMPTS).map(([k, v]) => [k, v])) });
}

// Actions: addProfile, updateProfile, deleteProfile, setActive, setPrompt, resetPrompt.
export async function POST(request) {
  if (!isLocal(request)) return forbidden();
  const body = await request.json();
  const s = await getSettings();
  if (s.activeId === "env") { s.profiles = []; s.activeId = null; } // .env fallback is never persisted
  switch (body.action) {
    case "addProfile": {
      const { label, apiKey, model } = body;
      if (!apiKey?.trim()) return Response.json({ error: "API key is required." }, { status: 400 });
      const p = { id: newId(), label: label?.trim() || `Account ${s.profiles.length + 1}`, apiKey: apiKey.trim(), model: model || "gemini-flash-lite-latest" };
      s.profiles.push(p);
      if (!s.activeId) s.activeId = p.id;
      break;
    }
    case "updateProfile": {
      const p = s.profiles.find((x) => x.id === body.id);
      if (!p) return Response.json({ error: "Profile not found." }, { status: 404 });
      if (body.label != null) p.label = body.label;
      if (body.model) p.model = body.model;
      if (body.apiKey?.trim()) p.apiKey = body.apiKey.trim();
      break;
    }
    case "deleteProfile":
      s.profiles = s.profiles.filter((x) => x.id !== body.id);
      if (s.activeId === body.id) s.activeId = s.profiles[0]?.id || null;
      break;
    case "setActive":
      if (s.profiles.some((x) => x.id === body.id)) s.activeId = body.id;
      break;
    case "setPrompt":
      s.prompts = { ...s.prompts, [body.name]: body.text };
      break;
    case "resetPrompt": {
      const { [body.name]: _, ...rest } = s.prompts || {};
      s.prompts = rest;
      break;
    }
    default:
      return Response.json({ error: "Unknown action." }, { status: 400 });
  }
  await saveSettings(s);
  return Response.json(publicSettings(s));
}
