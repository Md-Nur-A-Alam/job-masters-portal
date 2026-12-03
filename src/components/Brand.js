import Image from "next/image";

// Logo mark + wordmark. The wordmark is live text so it adapts to light and dark themes.
export default function Brand({ compact = false, tagline }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid h-10 w-12 shrink-0 place-items-center rounded-xl bg-white/90 p-1 shadow-sm ring-1 ring-black/5 dark:bg-white/95">
        <Image src="/brand/mark.png" alt="CSE Pathway logo" width={480} height={288} className="h-auto w-full" priority />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block text-lg font-extrabold tracking-tight">
            <span className="text-navy-800 dark:text-white">CSE</span> <span className="text-gradient">Pathway</span>
          </span>
          {tagline && <span className="block text-[11px] font-medium tracking-wide text-slate-500">{tagline}</span>}
        </span>
      )}
    </span>
  );
}
