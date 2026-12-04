"use client";

import { FileDown } from "lucide-react";

// Opens the browser print dialog; choose "Save as PDF". The page has an A4 print layout.
export default function PrintButton({ label = "Download PDF" }) {
  return (
    <button onClick={() => window.print()} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 transition hover:text-orange-700 hover:ring-orange-300">
      <FileDown size={16} aria-hidden /> {label}
    </button>
  );
}
