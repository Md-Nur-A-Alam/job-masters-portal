"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bot, Check, Database, ExternalLink, Globe, Loader2, RefreshCw, Send, Settings2, Sparkles, Trash2, User, X } from "lucide-react";
import { useLang } from "./LangProvider";
import { Badge, Card, PageHeader } from "./ui";
import Markdown from "./Markdown";
import { useLocal } from "@/lib/useLocal";
import { slug } from "@/lib/slug";

// Where each retrieved database record lives on the site.
function recordHref({ ref, title }) {
  const [file, id = ""] = ref.split("#");
  if (file === "universities.json") return id.includes("-ranking") || id === "tier-list" ? "/universities" : `/universities?q=${encodeURIComponent(title.replace(/\s*\(.*$/, ""))}`;
  if (file === "jobs.json") return "/jobs";
  if (file === "masters.json") return "/masters";
  if (file === "topic-list.json") { const [subj, topic] = id.split("/"); return topic ? `/topics/${subj}#${slug(topic)}` : `/topics/${subj}`; }
  if (file.startsWith("prep-")) return "/prep";
  if (file === "profile.json") return "/fit";
  return "/";
}

// Records the answer cites, else the best few that were retrieved.
function shownRecords(m) {
  const recs = m.records || [];
  const cited = recs.filter((r) => m.content?.includes(r.ref));
  return (cited.length ? cited : recs.slice(0, 4)).slice(0, 8);
}

const TASKS = [
  { id: "jobs", title: "Open lecturer jobs", desc: "Searches university career pages, bdjobs and notices for open CSE lecturer circulars, refreshes deadlines and moves closed posts to history.", file: "jobs.json" },
  { id: "masters", title: "M.Sc. admission windows", desc: "Checks BUET, KUET, CUET and RUET for new PG admission circulars and re-estimates the next windows.", file: "masters.json" },
  { id: "portals", title: "Career pages & salaries", desc: "Verifies careers pages and salary reports for the next batch of 15 universities (oldest-checked first).", file: "universities.json" },
];
const changeTone = { added: "emerald", updated: "indigo", expired: "amber", kept: "slate", skipped: "rose" };
const QUICK = [
  "Which CSE lecturer circulars are open right now? List deadlines.",
  "When is the next BUET M.Sc. CSE admission and what do I need?",
  "Compare the salary of a lecturer at tier-2 private universities.",
  "আগামী ৭ দিনের জন্য অপারেটিং সিস্টেমের পড়ার পরিকল্পনা দাও।",
];

async function api(path, body) {
  const res = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : undefined);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

function Chat({ ready }) {
  const { t } = useLang();
  const [messages, setMessages] = useLocal("assistant-chat", []);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const endRef = useRef(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  async function send(text) {
    const q = (text ?? input).trim();
    if (!q || busy) return;
    const next = [...messages, { role: "user", content: q }];
    setMessages(next);
    setInput("");
    setErr("");
    setBusy(true);
    try {
      const r = await api("/api/assistant/chat", { messages: next, search });
      setMessages([...next, { role: "assistant", content: r.text, sources: r.sources, records: r.records, model: r.model, notice: r.notice }]);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="Chat" icon={Bot} className="flex min-h-[560px] flex-col" action={
      <div className="flex items-center gap-2">
        <button onClick={() => setSearch((s) => !s)} aria-pressed={search} className={`flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold ring-1 transition ${search ? "bg-orange-50 text-orange-800 ring-orange-300" : "text-slate-600 ring-slate-200"}`}>
          <Globe size={14} aria-hidden /> Web search {search ? "on" : "off"}
        </button>
        {messages.length > 0 && <button onClick={() => setMessages([])} className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-700" aria-label="Clear chat" title="Clear chat"><Trash2 size={16} /></button>}
      </div>
    }>
      <div className="-mx-2 flex-1 space-y-4 overflow-y-auto px-2" style={{ maxHeight: "60vh" }} aria-live="polite">
        {!messages.length && (
          <div className="py-6 text-center">
            <span className="brand-gradient mx-auto grid h-14 w-14 place-items-center rounded-2xl text-white shadow-lg"><Sparkles size={26} aria-hidden /></span>
            <p className="mt-3 font-semibold text-slate-900">Ask about jobs, deadlines, admissions or your preparation</p>
            <p className="text-sm text-slate-500">Answers draw on your own database (jobs, universities, masters, topics, profile) plus Google Search, and cite both. English or বাংলা.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {QUICK.map((q) => (
                <button key={q} disabled={!ready} onClick={() => send(q)} className="cursor-pointer rounded-xl bg-surface/60 px-3 py-2 text-left text-xs font-medium text-slate-700 ring-1 ring-slate-200 transition hover:ring-orange-300 disabled:cursor-not-allowed disabled:opacity-50">{q}</button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${m.role === "user" ? "accent-gradient text-white" : "brand-gradient text-white"}`}>{m.role === "user" ? <User size={15} /> : <Bot size={15} />}</span>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${m.role === "user" ? "bg-orange-50 text-slate-900 ring-1 ring-orange-200" : "bg-surface/70 text-slate-800 ring-1 ring-slate-200"}`}>
              {m.notice && <p className="mb-2 rounded-lg bg-orange-50 px-2.5 py-1.5 text-xs font-medium text-orange-800 ring-1 ring-orange-200">{m.notice}</p>}
              {m.role === "user" ? <p className="whitespace-pre-wrap text-sm">{m.content}</p> : <Markdown text={m.content} />}
              {m.records?.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-2">
                  <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500"><Database size={11} aria-hidden /> From your database</span>
                  {shownRecords(m).map((r) => (
                    <Link key={r.ref} href={recordHref(r)} title={r.ref} className="inline-flex max-w-[220px] items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-orange-800 ring-1 ring-orange-200 hover:ring-navy-300">
                      <span className="truncate">{r.title}</span>
                    </Link>
                  ))}
                </div>
              )}
              {m.sources?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200 pt-2">
                  {m.sources.slice(0, 8).map((s, j) => (
                    <a key={j} href={s.uri} target="_blank" rel="noreferrer" className="inline-flex max-w-[220px] items-center gap-1 rounded-full bg-navy-50 px-2 py-0.5 text-[11px] font-medium text-navy-800 ring-1 ring-navy-200 hover:ring-orange-300">
                      <ExternalLink size={11} aria-hidden /><span className="truncate">{s.title}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <span className="brand-gradient grid h-8 w-8 place-items-center rounded-xl text-white"><Loader2 size={15} className="animate-spin" /></span>
            {search ? "Searching the web and thinking…" : "Thinking…"}
          </div>
        )}
        {err && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800 ring-1 ring-rose-200">{err}</p>}
        <div ref={endRef} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="mt-4 flex items-end gap-2">
        <label className="sr-only" htmlFor="chat-input">Message</label>
        <textarea
          id="chat-input"
          rows={2}
          value={input}
          disabled={!ready}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder={ready ? "Type a question… (Enter to send, Shift+Enter for a new line)" : "Add a Gemini API key in Settings to start"}
          className="min-h-12 flex-1 resize-none rounded-2xl border border-slate-200 bg-surface/70 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-orange-400 focus:ring-2 focus:ring-orange-200"
        />
        <button type="submit" disabled={!ready || busy || !input.trim()} aria-label="Send" className="accent-gradient grid h-12 w-12 cursor-pointer place-items-center rounded-2xl text-white shadow-lg shadow-orange-600/25 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50">
          {busy ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
        </button>
      </form>
    </Card>
  );
}

function Updates({ ready }) {
  const [pending, setPending] = useState({});
  const [running, setRunning] = useState({});
  const [errors, setErrors] = useState({});
  const [applied, setApplied] = useState({});

  useEffect(() => { api("/api/assistant/update").then((r) => setPending(r.pending)).catch(() => {}); }, []);

  async function run(id) {
    setRunning((r) => ({ ...r, [id]: true })); setErrors((e) => ({ ...e, [id]: "" })); setApplied((a) => ({ ...a, [id]: false }));
    try { const r = await api("/api/assistant/update", { task: id }); setPending((p) => ({ ...p, [id]: r.proposal })); }
    catch (e) { setErrors((x) => ({ ...x, [id]: e.message })); }
    finally { setRunning((r) => ({ ...r, [id]: false })); }
  }
  async function apply(id) {
    try { await api("/api/assistant/apply", { task: id }); setPending((p) => ({ ...p, [id]: null })); setApplied((a) => ({ ...a, [id]: true })); }
    catch (e) { setErrors((x) => ({ ...x, [id]: e.message })); }
  }
  async function discard(id) {
    await api("/api/assistant/update", { task: id, discard: true }).catch(() => {});
    setPending((p) => ({ ...p, [id]: null }));
  }

  return (
    <div className="space-y-4">
      {TASKS.map((tk) => {
        const p = pending[tk.id];
        const real = p?.changes?.filter((c) => ["added", "updated", "expired"].includes(c.type)).length || 0;
        return (
          <Card key={tk.id} title={tk.title} icon={RefreshCw} action={<Badge>{tk.file}</Badge>}>
            <p className="text-sm text-slate-600">{tk.desc}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button onClick={() => run(tk.id)} disabled={!ready || running[tk.id]} className="brand-gradient inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white shadow transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50">
                {running[tk.id] ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} {running[tk.id] ? "Searching… (up to 2 min)" : p ? "Run again" : "Run update"}
              </button>
              {applied[tk.id] && <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700"><Check size={16} /> Applied. The site reloads with the new data.</span>}
            </div>
            {errors[tk.id] && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800 ring-1 ring-rose-200">{errors[tk.id]}</p>}
            {p && (
              <div className="animate-scale mt-4 rounded-2xl bg-surface/60 p-4 ring-1 ring-slate-200">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <b className="text-slate-800">Proposal to review</b> · {new Date(p.createdAt).toLocaleString()} · {p.model} · {p.seconds}s
                </div>
                {p.note && <p className="mt-2 text-sm text-slate-700">{p.note}</p>}
                <ul className="mt-3 space-y-1.5">
                  {p.changes.map((c, i) => (
                    <li key={i} className="flex flex-wrap items-start gap-2 text-sm">
                      <Badge tone={changeTone[c.type]}>{c.type}</Badge>
                      <span className="font-medium text-slate-900">{c.label}</span>
                      <span className="text-slate-500">{c.detail}</span>
                      {c.url && <a href={c.url} target="_blank" rel="noreferrer" className="text-orange-600" aria-label="Open source"><ExternalLink size={13} /></a>}
                    </li>
                  ))}
                  {!p.changes.length && <li className="text-sm text-slate-500">No changes found.</li>}
                </ul>
                {p.sources?.length > 0 && (
                  <details className="mt-3 text-xs">
                    <summary className="cursor-pointer font-semibold text-slate-600">{p.sources.length} web sources</summary>
                    <ul className="mt-2 space-y-1">{p.sources.map((s, i) => <li key={i}><a href={s.uri} target="_blank" rel="noreferrer" className="text-navy-700 underline">{s.title}</a></li>)}</ul>
                  </details>
                )}
                <div className="mt-4 flex gap-2">
                  <button onClick={() => apply(tk.id)} className="accent-gradient inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white shadow"><Check size={16} /> Apply {real ? `${real} change${real > 1 ? "s" : ""}` : "(updates the checked date)"}</button>
                  <button onClick={() => discard(tk.id)} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:text-rose-700"><X size={16} /> Discard</button>
                </div>
              </div>
            )}
          </Card>
        );
      })}
      <p className="px-1 text-xs text-slate-500">Nothing is written until you press Apply. Each apply keeps a backup of the old file in <code>.assistant/backups</code>. Updates work while the site runs on your computer (<code>npm run dev</code>).</p>
    </div>
  );
}

export default function Assistant() {
  const [status, setStatus] = useState(null);
  useEffect(() => {
    api("/api/assistant/settings").then((s) => setStatus({ ok: true, active: s.profiles.find((p) => p.id === s.activeId) })).catch((e) => setStatus({ ok: false, error: e.message }));
  }, []);
  const ready = !!status?.active;

  return (
    <div className="space-y-6">
      <PageHeader icon={Sparkles} eyebrow="Gemini + Google Search" title="AI Assistant" subtitle="Chat about jobs, deadlines and preparation, or run a web-search update that refreshes the site's data after you review it.">
        <Link href="/settings" className="glass inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-slate-700 transition hover:text-orange-600">
          <Settings2 size={16} aria-hidden /> {status?.active ? `${status.active.label} · ${status.active.model}` : "Settings"}
        </Link>
      </PageHeader>
      {status && !ready && (
        <div className="glass rounded-2xl p-4 text-sm text-slate-700">
          {status.ok ? <>No Gemini API key yet. <Link href="/settings" className="font-semibold text-orange-600 underline">Add one in Settings</Link> (free keys come from Google AI Studio).</> : status.error}
        </div>
      )}
      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <Chat ready={ready} />
        <Updates ready={ready} />
      </div>
    </div>
  );
}
