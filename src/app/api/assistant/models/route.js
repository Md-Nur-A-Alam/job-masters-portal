import { listModels } from "@/lib/assistant/gemini";
import { getSettings, isLocal } from "@/lib/assistant/store";

// GET ?id=<profileId> lists models for a saved profile; POST {apiKey} lists models for a key being added.
export async function GET(request) {
  if (!isLocal(request)) return Response.json({ error: "Local only." }, { status: 403 });
  const id = new URL(request.url).searchParams.get("id");
  const s = await getSettings();
  const p = s.profiles.find((x) => x.id === id) || s.profiles.find((x) => x.id === s.activeId);
  if (!p) return Response.json({ error: "No API key saved yet." }, { status: 400 });
  try { return Response.json({ models: await listModels(p.apiKey) }); } catch (e) { return Response.json({ error: e.message }, { status: 502 }); }
}

export async function POST(request) {
  if (!isLocal(request)) return Response.json({ error: "Local only." }, { status: 403 });
  const { apiKey } = await request.json();
  try { return Response.json({ models: await listModels(apiKey) }); } catch (e) { return Response.json({ error: e.message }, { status: 502 }); }
}
