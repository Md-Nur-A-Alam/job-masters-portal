import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

import { slug } from "@/lib/slug";

const text = (n) => (typeof n === "string" || typeof n === "number" ? String(n) : Array.isArray(n) ? n.map(text).join("") : n?.props ? text(n.props.children) : "");

// Full Markdown for lectures, slides and answers: GFM tables, code, task lists and $math$ (KaTeX). No raw HTML.
export default function Md({ children, className = "prose-lecture" }) {
  return (
    <div className={className}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}
        components={{ h2: ({ children }) => <h2 id={slug(text(children))}>{children}</h2>, a: ({ href, children }) => <a href={href} target={href?.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{children}</a> }}>
        {children || ""}
      </ReactMarkdown>
    </div>
  );
}
