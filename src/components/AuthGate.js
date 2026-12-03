"use client";

import { useEffect, useState } from "react";
import { Loader2, Lock, LogOut } from "lucide-react";
import { Card, inputCls } from "./ui";

// Shows the assistant pages on this computer, or after the password when the site is deployed.
export default function AuthGate({ children }) {
  const [state, setState] = useState(null);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/assistant/login").then((r) => r.json()).then(setState).catch(() => setState({ authed: false, configured: false }));
  }, []);

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await fetch("/api/assistant/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: pw }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.ok) { setPw(""); setState((s) => ({ ...s, authed: true })); } else setErr(j.error || "Login failed.");
  }

  async function logout() {
    await fetch("/api/assistant/login", { method: "DELETE" });
    setState((s) => ({ ...s, authed: false }));
  }

  if (!state) return <div className="grid place-items-center py-24 text-slate-500"><Loader2 className="animate-spin" aria-label="Loading" /></div>;

  if (state.authed)
    return (
      <>
        {!state.local && (
          <div className="mb-3 flex justify-end">
            <button onClick={logout} className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"><LogOut size={14} aria-hidden /> Lock assistant</button>
          </div>
        )}
        {children}
      </>
    );

  return (
    <div className="mx-auto max-w-md py-10">
      <Card title="Assistant is locked" icon={Lock}>
        {state.configured ? (
          <form onSubmit={login} className="space-y-3">
            <p className="text-sm text-slate-600">The AI assistant uses your Gemini keys, so it needs the password set in <code>ASSISTANT_PASSWORD</code>. This browser stays signed in for 30 days.</p>
            <label className="block text-sm font-semibold text-slate-700" htmlFor="assistant-pw">Password</label>
            <input id="assistant-pw" type="password" autoComplete="current-password" className={inputCls} value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
            {err && <p role="alert" className="text-sm font-medium text-rose-700">{err}</p>}
            <button disabled={busy || !pw} className="brand-gradient inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">
              {busy && <Loader2 size={16} className="animate-spin" aria-hidden />} Unlock
            </button>
          </form>
        ) : (
          <p className="text-sm text-slate-600">Remote use is turned off. Add an <code>ASSISTANT_PASSWORD</code> environment variable on the host (Vercel → Project → Settings → Environment Variables) and redeploy. Everything else on the site works without it.</p>
        )}
      </Card>
    </div>
  );
}
