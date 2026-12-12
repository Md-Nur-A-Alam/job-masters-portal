import Link from "next/link";
import { BookOpen, FileText, NotebookText } from "lucide-react";
import notes from "@/data/notes.json";
import Md from "@/components/Md";
import { Badge, PageHeader } from "@/components/ui";

// Plain (non-interactive) notes of a scanned PDF, built from content-notes/<id>.md.
// Each block starts with a "Page N" marker (anchor #pg-N) so the text can be matched to the hard copy.
export default function PlainNotes({ id }) {
  const n = notes[id];
  const first = n.pages.find((p) => p.page)?.page;
  const last = [...n.pages].reverse().find((p) => p.page)?.page;
  return (
    <div className="space-y-6">
      <PageHeader icon={NotebookText} eyebrow="Notes" title={n.title} subtitle={`${n.bn} · ${n.source}`}>
        <Link href={`/materials?open=${encodeURIComponent(n.pdf)}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold ring-1 ring-slate-200 hover:bg-slate-100 hover:text-orange-600">
          <FileText size={16} aria-hidden />Original PDF
        </Link>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
          <nav aria-label="Contents" className="glass rounded-2xl p-4">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-500">Contents</h2>
            <ol className="space-y-1 text-sm">
              {n.toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="flex gap-2 rounded-lg px-2 py-1 text-slate-700 hover:bg-slate-100 hover:text-orange-600">
                    <span className="min-w-0 flex-1">{t.title}</span>
                    <span className="shrink-0 text-xs tabular-nums text-slate-400">{t.page}</span>
                  </a>
                </li>
              ))}
            </ol>
            <h2 className="mb-2 mt-4 text-xs font-bold uppercase tracking-widest text-slate-500">Book page</h2>
            <div className="flex flex-wrap gap-1">
              {n.pages.filter((p) => p.page).map((p) => (
                <a key={p.page} href={`#pg-${p.page}`} className="min-w-9 rounded-md px-1.5 py-0.5 text-center text-xs font-semibold tabular-nums text-slate-600 ring-1 ring-slate-200 hover:bg-orange-50 hover:text-orange-700">{p.page}</a>
              ))}
            </div>
          </nav>
        </aside>

        <article className="glass min-w-0 rounded-2xl p-4 sm:p-6">
          <p className="mb-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <BookOpen size={16} aria-hidden /> Cloud IT Solution, pages {first}–{last}.
            <Badge tone="amber">Book note</Badge> marks a mistake in the book and its correction; <Badge tone="sky">Extra</Badge> is added material.
          </p>
          {n.pages.map((p, i) => (
            <section key={i} id={p.page ? `pg-${p.page}` : undefined} className="scroll-mt-24">
              {p.page && (
                <div className="my-4 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-slate-400" aria-label={`Book page ${p.page}`}>
                  <span className="h-px flex-1 bg-slate-200" />
                  <span className="rounded-full px-2.5 py-0.5 ring-1 ring-slate-200">Page {p.page}</span>
                  <span className="h-px flex-1 bg-slate-200" />
                </div>
              )}
              <Md>{p.md}</Md>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
