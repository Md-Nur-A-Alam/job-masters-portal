import { generate } from "@/lib/assistant/gemini";
import { getSettings, guard } from "@/lib/assistant/store";
import { promptText, siteContext, today } from "@/lib/assistant/tasks";
import { fill } from "@/lib/assistant/prompts";
import { retrieve } from "@/lib/assistant/retrieve";

export async function POST(request) {
  { const denied = guard(request); if (denied) return denied; }
  const { messages = [], search = true, profileId, model: wanted } = await request.json();
  // The chat can pick its own account and model per request (falls back to the active one).
  const s = await getSettings();
  const profile = s.profiles.find((p) => p.id === profileId) || s.profiles.find((p) => p.id === s.activeId) || s.profiles[0];
  if (!profile) return Response.json({ error: "No Gemini API key yet: add GEMINI_API_KEY_1 to the environment variables." }, { status: 400 });
  const model = typeof wanted === "string" && /^[\w.-]{3,80}$/.test(wanted) ? wanted : profile.model;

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
    const res = await generate({ apiKey: profile.apiKey, model, system, contents, search });
    return Response.json({ ...res, model, account: profile.label, records: records_ });
  } catch (e) {
    // Web search not allowed on this key: answer without it and say so.
    if (e.code === "search-quota") {
      try {
        const res = await generate({ apiKey: profile.apiKey, model, system, contents, search: false });
        return Response.json({ ...res, model, account: profile.label, records: records_, notice: "Web search is not available on this API key (free projects usually need billing for Google Search). This answer uses your database and the model's own knowledge only." });
      } catch (e2) {
        return Response.json({ error: e2.message, code: e2.code, model }, { status: 502 });
      }
    }
    return Response.json({ error: e.message, code: e.code, model }, { status: 502 });
  }
}
