import { generate } from "@/lib/assistant/gemini";
import { activeProfile, isLocal } from "@/lib/assistant/store";
import { promptText, siteContext, today } from "@/lib/assistant/tasks";
import { fill } from "@/lib/assistant/prompts";
import { retrieve } from "@/lib/assistant/retrieve";

export async function POST(request) {
  if (!isLocal(request)) return Response.json({ error: "Local only." }, { status: 403 });
  const profile = await activeProfile();
  if (!profile) return Response.json({ error: "Add a Gemini API key on the Settings page first." }, { status: 400 });
  const { messages = [], search = true } = await request.json();

  // RAG: retrieve the database records that match this question (earlier user turns help with follow-ups).
  const users = messages.filter((m) => m.role === "user");
  const question = users.at(-1)?.content || "";
  const records = await retrieve(question, { history: users.slice(-3, -1).map((m) => m.content).join(" ") });
  const retrieved = records.length ? records.map((r) => `[${r.ref}] ${r.text}`).join("\n\n") : "(no matching records in the database)";

  const { context, profile: prof } = await siteContext();
  let system = fill(await promptText("chat"), { today: today(), context, profile: prof, retrieved });
  if (!system.includes(retrieved.slice(0, 60))) system += `\n\nRecords retrieved from the database for this question:\n${retrieved}`; // custom prompts without {{retrieved}}
  const contents = messages.slice(-20).map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
  const records_ = records.map(({ ref, kind, title, score }) => ({ ref, kind, title, score }));

  try {
    const res = await generate({ apiKey: profile.apiKey, model: profile.model, system, contents, search });
    return Response.json({ ...res, model: profile.model, records: records_ });
  } catch (e) {
    // Web search not allowed on this key: answer without it and say so.
    if (e.code === "search-quota") {
      try {
        const res = await generate({ apiKey: profile.apiKey, model: profile.model, system, contents, search: false });
        return Response.json({ ...res, model: profile.model, records: records_, notice: "Web search is not available on this API key (free projects usually need billing for Google Search). This answer uses your database and the model's own knowledge only." });
      } catch (e2) {
        return Response.json({ error: e2.message }, { status: 502 });
      }
    }
    return Response.json({ error: e.message }, { status: 502 });
  }
}
