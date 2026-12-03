"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, KeyRound, Loader2, Plus, RotateCcw, Save, ScrollText, Settings2, Trash2 } from "lucide-react";
import { Badge, Card, PageHeader, Segmented, inputCls } from "./ui";

async function api(path, body) {
  const res = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : undefined);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

function ModelSelect({ value, onChange, models, loading, onLoad, id }) {
  return (
    <div className="flex gap-2">
      <select id={id} className={`${inputCls} min-w-0 flex-1`} value={value} onChange={(e) => onChange(e.target.value)}>
        {!models.some((m) => m.id === value) && <option value={value}>{value}</option>}
        {models.map((m) => <option key={m.id} value={m.id}>{m.label} ({m.id})</option>)}
      </select>
      <button type="button" onClick={onLoad} className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-navy-700 ring-1 ring-slate-200 hover:ring-orange-300">
        {loading ? <Loader2 size={14} className="animate-spin" /> : null} Load models
      </button>
    </div>
  );
}

export default function Settings() {
  const [s, setS] = useState(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [models, setModels] = useState({});
  const [loadingModels, setLoadingModels] = useState(null);
  const [form, setForm] = useState({ label: "", apiKey: "", model: "gemini-flash-lite-latest" });
  const [newModels, setNewModels] = useState([]);
  const [promptTab, setPromptTab] = useState("chat");
  const [draft, setDraft] = useState({});

  const load = () => api("/api/assistant/settings").then(setS).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };
  const act = async (body, m) => { try { setErr(""); const r = await api("/api/assistant/settings", body); setS((x) => ({ ...x, ...r })); if (m) flash(m); } catch (e) { setErr(e.message); } };

  async function loadModels(id) {
    setLoadingModels(id);
    try { const r = await api(`/api/assistant/models?id=${id}`); setModels((m) => ({ ...m, [id]: r.models })); } catch (e) { setErr(e.message); }
    setLoadingModels(null);
  }
  async function loadNewModels() {
    if (!form.apiKey) return setErr("Paste the API key first.");
    setLoadingModels("new");
    try { const r = await api("/api/assistant/models", { apiKey: form.apiKey }); setNewModels(r.models); flash(`Key works: ${r.models.length} models available.`); } catch (e) { setErr(e.message); }
    setLoadingModels(null);
  }

  if (!s) return <p className="text-sm text-slate-500">{err || "Loading…"}</p>;
  const promptText = draft[promptTab] ?? s.prompts?.[promptTab] ?? s.defaults[promptTab].text;
  const customised = s.prompts?.[promptTab] != null;

  return (
    <div className="space-y-6">
      <PageHeader icon={Settings2} eyebrow="Assistant" title="Settings" subtitle="Keys come from environment variables (GEMINI_API_KEY_1, _2 …) or are saved on this computer in .assistant/settings.json (git-ignored). They are never sent to the browser in full." />
      {s.onVercel && <p className="rounded-xl bg-orange-50 px-4 py-2.5 text-sm text-orange-900 ring-1 ring-orange-200">Running on Vercel: changes made on this page (active account, model, prompts, added accounts) are temporary and can reset at any time. For lasting changes, edit the environment variables in Vercel (GEMINI_ACTIVE, GEMINI_MODEL_n) and redeploy, or change them on your computer.</p>}
      {err && <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-800 ring-1 ring-rose-200">{err}</p>}
      {msg && <p className="animate-scale flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800 ring-1 ring-emerald-200"><CheckCircle2 size={16} /> {msg}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Gemini accounts" icon={KeyRound}>
          {!s.profiles.length && <p className="text-sm text-slate-500">No account yet. Add one on the right.</p>}
          <ul className="space-y-3">
            {s.profiles.map((p) => (
              <li key={p.id} className={`rounded-2xl p-4 ring-1 transition ${p.id === s.activeId ? "bg-orange-50 ring-orange-300" : "bg-surface/60 ring-slate-200"}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <input aria-label="Account name" className="min-w-0 flex-1 bg-transparent font-semibold text-slate-900 outline-none" defaultValue={p.label} onBlur={(e) => e.target.value !== p.label && act({ action: "updateProfile", id: p.id, label: e.target.value }, "Name saved.")} />
                  <Badge>{p.keyPreview}</Badge>
                  {p.fromEnv && <Badge tone="indigo">env</Badge>}
                  {p.id === s.activeId ? <Badge tone="amber">Active</Badge> : <button onClick={() => act({ action: "setActive", id: p.id }, `Switched to ${p.label}.`)} className="min-h-8 cursor-pointer rounded-lg px-2.5 text-xs font-semibold text-navy-700 ring-1 ring-slate-200 hover:ring-orange-300">Use this</button>}
                  {!p.fromEnv && <button onClick={() => confirm(`Delete ${p.label}?`) && act({ action: "deleteProfile", id: p.id }, "Account removed.")} aria-label={`Delete ${p.label}`} className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700"><Trash2 size={15} /></button>}
                </div>
                <label className="mt-3 block text-xs font-semibold text-slate-600" htmlFor={`m-${p.id}`}>Model</label>
                <ModelSelect id={`m-${p.id}`} value={p.model} models={models[p.id] || []} loading={loadingModels === p.id} onLoad={() => loadModels(p.id)} onChange={(v) => act({ action: "updateProfile", id: p.id, model: v }, `Model set to ${v}.`)} />
                {p.fromEnv ? <p className="mt-2 text-xs text-slate-500">Key from environment variables; change it there.</p> : <details className="mt-2 text-xs">
                  <summary className="cursor-pointer font-semibold text-slate-600">Replace API key</summary>
                  <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const k = e.target.key.value; if (k) act({ action: "updateProfile", id: p.id, apiKey: k }, "Key replaced."); e.target.reset(); }}>
                    <input name="key" type="password" autoComplete="off" placeholder="New API key" className={`${inputCls} flex-1`} />
                    <button className="min-h-10 cursor-pointer rounded-xl px-3 text-xs font-semibold text-white brand-gradient">Save</button>
                  </form>
                </details>}
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Add an account" icon={Plus}>
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); act({ action: "addProfile", ...form }, "Account added.").then(() => setForm({ label: "", apiKey: "", model: form.model })); }}>
            <div>
              <label className="text-xs font-semibold text-slate-600" htmlFor="new-label">Name</label>
              <input id="new-label" className={`${inputCls} mt-1 w-full`} placeholder="e.g. Personal Gmail" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600" htmlFor="new-key">Gemini API key</label>
              <input id="new-key" type="password" autoComplete="off" className={`${inputCls} mt-1 w-full`} placeholder="Paste the key from Google AI Studio" value={form.apiKey} onChange={(e) => setForm({ ...form, apiKey: e.target.value })} />
              <p className="mt-1 text-xs text-slate-500">Get a key at <a className="text-orange-600 underline" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">aistudio.google.com/apikey</a>. Use a different Google account for a separate quota.</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600" htmlFor="new-model">Model</label>
              <div className="mt-1"><ModelSelect id="new-model" value={form.model} models={newModels} loading={loadingModels === "new"} onLoad={loadNewModels} onChange={(v) => setForm({ ...form, model: v })} /></div>
              <p className="mt-1 text-xs text-slate-500">“Load models” also tests the key. Flash models are fast and cheap; Pro models reason better for the data updates.</p>
            </div>
            <button className="accent-gradient inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-5 text-sm font-bold text-white shadow-lg shadow-orange-600/25"><Plus size={16} /> Add account</button>
          </form>
        </Card>
      </div>

      <Card title="Prompts" icon={ScrollText} action={customised ? <Badge tone="amber">Customised</Badge> : <Badge>Default</Badge>}>
        <p className="mb-3 text-sm text-slate-600">These are the instructions the assistant follows. Placeholders like <code>{"{{today}}"}</code> and <code>{"{{current}}"}</code> are filled in automatically each run.</p>
        <Segmented label="Prompt" value={promptTab} onChange={setPromptTab} options={Object.entries(s.defaults).map(([k, v]) => [k, v.label.replace("Update: ", "")])} />
        <textarea aria-label="Prompt text" value={promptText} onChange={(e) => setDraft((d) => ({ ...d, [promptTab]: e.target.value }))} rows={18} className="mt-3 w-full rounded-2xl border border-slate-200 bg-surface/70 p-4 font-mono text-xs leading-relaxed text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-200" />
        <div className="mt-3 flex gap-2">
          <button onClick={() => act({ action: "setPrompt", name: promptTab, text: promptText }, "Prompt saved.").then(() => setDraft((d) => ({ ...d, [promptTab]: undefined })))} className="brand-gradient inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white"><Save size={16} /> Save prompt</button>
          <button onClick={() => act({ action: "resetPrompt", name: promptTab }, "Prompt reset to default.").then(() => setDraft((d) => ({ ...d, [promptTab]: undefined })))} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:text-orange-600"><RotateCcw size={16} /> Reset to default</button>
        </div>
      </Card>

      {s.log?.length > 0 && (
        <Card title="Recent assistant activity" icon={ScrollText}>
          <ul className="divide-y divide-slate-200/70 text-sm">
            {s.log.map((l, i) => (
              <li key={i} className="flex flex-wrap gap-2 py-2">
                <span className="text-xs text-slate-500">{new Date(l.at).toLocaleString()}</span>
                <Badge tone={l.kind === "update-applied" ? "emerald" : "indigo"}>{l.kind}</Badge>
                <span className="text-slate-700">{l.task} {l.file ? `→ ${l.file}` : ""} · {l.changes} change(s) {l.model ? `· ${l.model}` : ""}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
