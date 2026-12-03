const BASE = "https://generativelanguage.googleapis.com/v1beta";

export class GeminiError extends Error {
  constructor(message, code) { super(message); this.code = code; }
}

// Turns Google's raw errors into an explanation and a code the routes can act on.
function explain(status, raw, search) {
  const m = raw || "";
  if (/quota|rate limit|RESOURCE_EXHAUSTED/i.test(m) || status === 429) {
    if (search) return new GeminiError("Web search (Google Search grounding) is not available on this API key: its quota is 0 or used up. Free Google AI Studio projects usually need billing enabled to use search. Ordinary chat still works.", "search-quota");
    return new GeminiError("This key has used up its request quota for now. Wait a minute, switch to a Flash-Lite model, or add another account in Settings.", "quota");
  }
  if (/high demand|overloaded|UNAVAILABLE/i.test(m) || status === 503) return new GeminiError("This model is busy right now (high demand). Try again in a minute or pick a Flash-Lite model in Settings.", "busy");
  if (/no longer available|not found|is not supported/i.test(m)) return new GeminiError(`This model cannot be used with your key: ${m} Pick another model in Settings (press Load models).`, "model");
  if (/API key not valid|PERMISSION_DENIED|API_KEY/i.test(m)) return new GeminiError("Google rejected the API key. Check that it was copied in full, or replace it in Settings.", "key");
  return new GeminiError(m || `Gemini request failed (${status})`, "other");
}

async function callOnce({ apiKey, model, system, contents, search, temperature }) {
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
  if (!res.ok) throw explain(res.status, json?.error?.message, search);
  return json;
}

// Calls Gemini generateContent. With search=true it enables Google Search grounding and returns the cited web sources.
// Retries once after a short pause when the model is busy.
export async function generate({ apiKey, model, system, contents, search = true, temperature = 0.3 }) {
  let json;
  try {
    json = await callOnce({ apiKey, model, system, contents, search, temperature });
  } catch (e) {
    if (e.code !== "busy") throw e;
    await new Promise((r) => setTimeout(r, 2500));
    json = await callOnce({ apiKey, model, system, contents, search, temperature });
  }
  const cand = json.candidates?.[0];
  const text = (cand?.content?.parts || []).map((p) => p.text || "").join("").trim();
  const chunks = cand?.groundingMetadata?.groundingChunks || [];
  const sources = [];
  for (const c of chunks) if (c.web?.uri && !sources.some((s) => s.uri === c.web.uri)) sources.push({ uri: c.web.uri, title: c.web.title || c.web.uri });
  const queries = cand?.groundingMetadata?.webSearchQueries || [];
  if (!text) throw new GeminiError(cand?.finishReason ? `Empty answer (finish reason: ${cand.finishReason})` : "Empty answer from Gemini", "empty");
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
