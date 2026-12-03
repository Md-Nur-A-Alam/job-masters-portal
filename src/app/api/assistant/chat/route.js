import { generate } from "@/lib/assistant/gemini";
import { activeProfile, isLocal } from "@/lib/assistant/store";
import { promptText, siteContext, today } from "@/lib/assistant/tasks";
import { fill } from "@/lib/assistant/prompts";

export async function POST(request) {
  if (!isLocal(request)) return Response.json({ error: "Local only." }, { status: 403 });
  const profile = await activeProfile();
  if (!profile) return Response.json({ error: "Add a Gemini API key on the Settings page first." }, { status: 400 });
  const { messages = [], search = true } = await request.json();
  const { context, profile: prof } = await siteContext();
  const system = fill(await promptText("chat"), { today: today(), context, profile: prof });
  const contents = messages.slice(-20).map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
  try {
    const res = await generate({ apiKey: profile.apiKey, model: profile.model, system, contents, search });
    return Response.json({ ...res, model: profile.model });
  } catch (e) {
    // Web search not allowed on this key: answer without it and say so.
    if (e.code === "search-quota") {
      try {
        const res = await generate({ apiKey: profile.apiKey, model: profile.model, system, contents, search: false });
        return Response.json({ ...res, model: profile.model, notice: "Web search is not available on this API key (free projects usually need billing for Google Search), so this answer was not checked against the web. Verify dates on the official site." });
      } catch (e2) {
        return Response.json({ error: e2.message }, { status: 502 });
      }
    }
    return Response.json({ error: e.message }, { status: 502 });
  }
}
