import { DEFAULT_PROMPTS } from "@/lib/assistant/prompts";
import { ON_VERCEL, getSettings, guard, publicSettings, saveSettings } from "@/lib/assistant/store";

export async function GET(request) {
  { const denied = guard(request); if (denied) return denied; }
  const s = await getSettings();
  return Response.json({ ...publicSettings(s), onVercel: ON_VERCEL, defaults: Object.fromEntries(Object.entries(DEFAULT_PROMPTS).map(([k, v]) => [k, v])) });
}

// Actions: updateProfile (label, model), deleteProfile, setActive, setPrompt, resetPrompt.
export async function POST(request) {
  { const denied = guard(request); if (denied) return denied; }
  const body = await request.json();
  const s = await getSettings();
  switch (body.action) {
    case "updateProfile": {
      const p = s.profiles.find((x) => x.id === body.id);
      if (!p) return Response.json({ error: "Profile not found." }, { status: 404 });
      if (p.fromEnv) {
        // The key comes from environment variables; only the label and model can be overridden here.
        s.envOverrides = { ...s.envOverrides, [p.id]: { ...s.envOverrides?.[p.id], ...(body.label != null && { label: body.label }), ...(body.model && { model: body.model }) } };
      }
      if (body.label != null) p.label = body.label;
      if (body.model) p.model = body.model;
      break;
    }
    case "deleteProfile":
      if (s.profiles.find((x) => x.id === body.id)?.fromEnv) return Response.json({ error: "This account comes from environment variables; remove it there." }, { status: 400 });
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
  return Response.json({ ...publicSettings(s), onVercel: ON_VERCEL });
}
