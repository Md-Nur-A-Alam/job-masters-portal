import { listModels } from "@/lib/assistant/gemini";
import { getSettings, guard } from "@/lib/assistant/store";

// GET ?id=<profileId> lists the models available to that account.
export async function GET(request) {
  { const denied = guard(request); if (denied) return denied; }
  const id = new URL(request.url).searchParams.get("id");
  const s = await getSettings();
  const p = s.profiles.find((x) => x.id === id) || s.profiles.find((x) => x.id === s.activeId);
  if (!p) return Response.json({ error: "No API key saved yet." }, { status: 400 });
  try { return Response.json({ models: await listModels(p.apiKey) }); } catch (e) { return Response.json({ error: e.message }, { status: 502 }); }
}
