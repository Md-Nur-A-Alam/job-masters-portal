const BASE = "https://generativelanguage.googleapis.com/v1beta";

// Calls Gemini generateContent. With search=true it enables Google Search grounding and returns the cited web sources.
export async function generate({ apiKey, model, system, contents, search = true, temperature = 0.3 }) {
  const body = {
    contents,
    generationConfig: { temperature },
    ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
    ...(search ? { tools: [{ google_search: {} }] } : {}),
  };
  const res = await fetch(`${BASE}/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(180_000),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.error?.message || `Gemini request failed (${res.status})`);
  const cand = json.candidates?.[0];
  const text = (cand?.content?.parts || []).map((p) => p.text || "").join("").trim();
  const chunks = cand?.groundingMetadata?.groundingChunks || [];
  const sources = [];
  for (const c of chunks) if (c.web?.uri && !sources.some((s) => s.uri === c.web.uri)) sources.push({ uri: c.web.uri, title: c.web.title || c.web.uri });
  const queries = cand?.groundingMetadata?.webSearchQueries || [];
  if (!text) throw new Error(cand?.finishReason ? `Empty answer (finish reason: ${cand.finishReason})` : "Empty answer from Gemini");
  return { text, sources, queries, usage: json.usageMetadata };
}

// Lists models this key can use for generateContent.
export async function listModels(apiKey) {
  const res = await fetch(`${BASE}/models?pageSize=200`, { headers: { "x-goog-api-key": apiKey }, signal: AbortSignal.timeout(30_000) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.error?.message || `Could not list models (${res.status})`);
  return (json.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent") && m.name.includes("gemini"))
    .map((m) => ({ id: m.name.replace(/^models\//, ""), label: m.displayName || m.name, inputTokens: m.inputTokenLimit }))
    .sort((a, b) => b.id.localeCompare(a.id));
}

// Pulls the first JSON object out of a model answer (```json fenced or bare).
export function extractJson(text) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fenced ? fenced[1] : text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  try { return JSON.parse(raw); } catch { throw new Error("The model did not return valid JSON. Try again or switch to a stronger model."); }
}
