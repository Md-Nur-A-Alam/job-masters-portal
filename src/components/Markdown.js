// Tiny, safe renderer for assistant answers: paragraphs, bullet/numbered lists, **bold**, `code` and links.
function inline(text, key) {
  const parts = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|https?:\/\/[^\s)]+)/g;
  let last = 0, m, i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) parts.push(<strong key={`${key}-${i++}`}>{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith("`")) parts.push(<code key={`${key}-${i++}`} className="rounded bg-slate-100 px-1 text-[0.9em]">{tok.slice(1, -1)}</code>);
    else if (tok.startsWith("[")) {
      const [, label, href] = tok.match(/\[([^\]]+)\]\(([^)]+)\)/);
      parts.push(<a key={`${key}-${i++}`} href={href} target="_blank" rel="noreferrer" className="font-medium text-orange-600 underline">{label}</a>);
    } else parts.push(<a key={`${key}-${i++}`} href={tok} target="_blank" rel="noreferrer" className="break-all text-orange-600 underline">{tok}</a>);
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export default function Markdown({ text }) {
  const blocks = [];
  let list = null;
  text.split("\n").forEach((line, n) => {
    const li = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)/);
    const h = line.match(/^#{1,4}\s+(.*)/);
    if (li) {
      if (!list) { list = { ordered: /^\s*\d/.test(line), items: [] }; blocks.push(list); }
      list.items.push(li[1]);
      return;
    }
    list = null;
    if (h) blocks.push({ h: h[1] });
    else if (line.trim()) blocks.push({ p: line });
  });
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {blocks.map((b, i) =>
        b.items ? (
          b.ordered ? <ol key={i} className="list-decimal space-y-1 pl-5">{b.items.map((x, j) => <li key={j}>{inline(x, `${i}-${j}`)}</li>)}</ol>
                    : <ul key={i} className="list-disc space-y-1 pl-5">{b.items.map((x, j) => <li key={j}>{inline(x, `${i}-${j}`)}</li>)}</ul>
        ) : b.h ? <p key={i} className="font-bold text-slate-900">{inline(b.h, i)}</p> : <p key={i}>{inline(b.p, i)}</p>
      )}
    </div>
  );
}
