"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Maximize, Minimize, NotebookPen, X } from "lucide-react";
import Md from "@/components/Md";

// Web slide deck: ←/→/Space to move, F full screen, N speaker notes, Esc to leave full screen.
export default function Deck({ slides, title, subject, backHref }) {
  const [i, setI] = useState(0);
  const [notes, setNotes] = useState(false);
  const [full, setFull] = useState(false);
  const [ready, setReady] = useState(false);
  const root = useRef(null);
  const touch = useRef(null);
  const n = slides.length;
  const go = useCallback((d) => setI((x) => Math.max(0, Math.min(n - 1, x + d))), [n]);

  useEffect(() => {
    const h = parseInt(location.hash.slice(1), 10);
    if (h >= 1 && h <= n) setI(h - 1);
    setReady(true);
  }, [n]);
  useEffect(() => { if (ready) history.replaceState(null, "", `#${i + 1}`); }, [i, ready]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.("input, textarea")) return;
      if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); go(1); }
      else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); go(-1); }
      else if (e.key === "Home") setI(0);
      else if (e.key === "End") setI(n - 1);
      else if (e.key.toLowerCase() === "n") setNotes((v) => !v);
      else if (e.key.toLowerCase() === "f") toggleFull();
    };
    const onFs = () => setFull(!!document.fullscreenElement);
    addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);
    document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", onKey); document.removeEventListener("fullscreenchange", onFs); document.body.style.overflow = ""; };
  }, [go, n]);

  function toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen();
    else root.current?.requestFullscreen?.();
  }

  const s = slides[i];
  const first = i === 0;
  const iconBtn = "grid h-10 w-10 cursor-pointer place-items-center rounded-xl text-slate-600 ring-1 ring-slate-300 transition hover:text-orange-700 hover:ring-orange-300";

  if (!ready) return null;
  // Portal to <body>: an animated (transformed) ancestor in the app shell would trap position:fixed.
  return createPortal(
    <div ref={root} className="fixed inset-0 z-[1400] flex flex-col bg-[#f4efe4] text-[#12100c]"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - (touch.current ?? 0); if (Math.abs(d) > 50) go(d < 0 ? 1 : -1); }}>
      <div className="flex items-center gap-3 px-4 py-3">
        <Link href={backHref} className={iconBtn} aria-label="Close slides"><X size={18} /></Link>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-[#0b2545]">{title}</div>
          <div className="truncate text-xs text-[#5e5545]">{subject}</div>
        </div>
        <span className="text-sm font-semibold tabular-nums text-[#5e5545]">{i + 1} / {n}</span>
        <button onClick={() => setNotes((v) => !v)} aria-pressed={notes} className={`${iconBtn} ${notes ? "bg-[#0b2545] text-white" : ""}`} aria-label="Speaker notes (N)" title="Speaker notes (N)"><NotebookPen size={17} /></button>
        <button onClick={toggleFull} className={iconBtn} aria-label="Full screen (F)" title="Full screen (F)">{full ? <Minimize size={17} /> : <Maximize size={17} />}</button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-3 sm:px-10">
        <button onClick={() => go(-1)} disabled={first} className="absolute left-1 z-10 hidden h-12 w-12 cursor-pointer place-items-center rounded-full bg-white/80 text-[#0b2545] shadow ring-1 ring-black/10 disabled:opacity-0 sm:grid" aria-label="Previous slide"><ChevronLeft size={22} /></button>
        <section key={i} aria-roledescription="slide" aria-label={`Slide ${i + 1} of ${n}`}
          className={`animate-scale relative flex aspect-video max-h-full w-full max-w-[min(100%,calc((100vh-9rem)*16/9))] flex-col overflow-hidden rounded-[1.75rem] shadow-2xl ring-1 ring-black/10 ${first ? "justify-center text-white" : "bg-[#fffdf8]"}`}
          style={first ? { backgroundImage: "linear-gradient(135deg,#0b2545 0%,#13406b 60%,#0f766e 130%)" } : undefined}>
          {!first && <div className="h-2 w-full shrink-0" style={{ backgroundImage: "linear-gradient(90deg,#0b2545,#0f766e 55%,#e35d0a)" }} />}
          <div className={`min-h-0 flex-1 overflow-auto px-[6%] ${first ? "flex flex-col justify-center py-[5%] [&_h1]:text-white [&_h2]:text-white [&_strong]:text-[#ffb27a]" : "py-[4%]"}`}>
            <Md className="prose-slide">{s.body}</Md>
          </div>
          <div className={`flex shrink-0 items-center justify-between px-[6%] pb-3 text-[11px] font-semibold ${first ? "text-white/70" : "text-[#8c7f66]"}`}>
            <span>CSE Pathway · {subject}</span><span>{i + 1}</span>
          </div>
        </section>
        <button onClick={() => go(1)} disabled={i === n - 1} className="absolute right-1 z-10 hidden h-12 w-12 cursor-pointer place-items-center rounded-full bg-white/80 text-[#0b2545] shadow ring-1 ring-black/10 disabled:opacity-0 sm:grid" aria-label="Next slide"><ChevronRight size={22} /></button>
      </div>

      {notes && (
        <div className="max-h-[30vh] overflow-auto border-t border-[#dccfb8] bg-[#fffdf8] px-6 py-3 text-sm">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[#0f766e]">Speaker notes</div>
          {s.notes ? <Md className="prose-lecture text-sm">{s.notes}</Md> : <p className="text-[#8c7f66]">No notes for this slide.</p>}
        </div>
      )}
      <div className="h-1.5 w-full bg-[#dccfb8]" aria-hidden><div className="h-full transition-[width] duration-300" style={{ width: `${((i + 1) / n) * 100}%`, backgroundImage: "linear-gradient(90deg,#0f766e,#e35d0a)" }} /></div>
    </div>,
    document.body
  );
}
