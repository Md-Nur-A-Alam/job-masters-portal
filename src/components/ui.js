// Shared glass UI primitives. Colours come from theme tokens, so light and dark both work.

export function Card({ title, children, className = "", action, icon: Icon }) {
  return (
    <section className={`glass glossy rounded-3xl p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && (
            <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-slate-900">
              {Icon && <span className="grid h-8 w-8 place-items-center rounded-xl bg-navy-50 text-navy-700"><Icon size={17} aria-hidden /></span>}
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const kpiTones = {
  indigo: ["text-navy-700", "bg-navy-100 text-navy-700"],
  emerald: ["text-emerald-700", "bg-emerald-100 text-emerald-700"],
  amber: ["text-orange-700", "bg-orange-100 text-orange-700"],
  rose: ["text-rose-700", "bg-rose-100 text-rose-700"],
  sky: ["text-sky-700", "bg-sky-100 text-sky-700"],
};

export function Kpi({ label, value, sub, tone = "indigo", icon: Icon }) {
  const [text, chip] = kpiTones[tone] || kpiTones.indigo;
  return (
    <div className="glass glossy lift rounded-2xl p-4">
      <div className="flex items-start justify-between gap-2">
        <div className={`text-3xl font-extrabold tracking-tight tabular-nums ${text}`}>{value}</div>
        {Icon && <span className={`grid h-9 w-9 place-items-center rounded-xl ${chip}`}><Icon size={18} aria-hidden /></span>}
      </div>
      <div className="mt-1 text-sm font-semibold text-slate-700">{label}</div>
      {sub && <div className="mt-0.5 text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

export function Badge({ children, tone = "slate" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-700 ring-slate-200",
    indigo: "bg-navy-50 text-navy-800 ring-navy-200",
    emerald: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    amber: "bg-orange-50 text-orange-800 ring-orange-200",
    rose: "bg-rose-50 text-rose-800 ring-rose-200",
    sky: "bg-sky-50 text-sky-800 ring-sky-200",
  };
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${tones[tone]}`}>{children}</span>;
}

export const tierTone = { 1: "rose", 2: "amber", 3: "sky" };

export function ExtLink({ href, children, className = "" }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`break-all font-medium text-navy-700 underline-offset-2 hover:text-orange-600 hover:underline ${className}`}>
      {children}
    </a>
  );
}

export function PageHeader({ title, subtitle, children, eyebrow, icon: Icon }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-start gap-4">
        {Icon && (
          <span className="brand-gradient hidden h-14 w-14 shrink-0 place-items-center rounded-2xl text-white shadow-lg shadow-navy-900/25 sm:grid">
            <Icon size={26} aria-hidden />
          </span>
        )}
        <div>
          {eyebrow && <div className="mb-1 text-xs font-bold uppercase tracking-widest text-orange-600">{eyebrow}</div>}
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

export function ProgressRing({ value, size = 56, stroke = 6, label }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={label ?? `${Math.round(pct * 100)}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-slate-200" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke="url(#ring-grad)"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset 600ms cubic-bezier(.22,1,.36,1)" }}
        />
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff7f2e" />
            <stop offset="100%" stopColor="#f05a00" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute text-xs font-bold tabular-nums text-slate-800">{Math.round(pct * 100)}%</span>
    </span>
  );
}

export function Bar({ value, className = "" }) {
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-slate-200/70 ${className}`}>
      <div className="h-full rounded-full accent-gradient transition-[width] duration-700 ease-out" style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} />
    </div>
  );
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-2xl bg-slate-100/80 p-1 ring-1 ring-slate-200">
      {options.map(([v, l]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          aria-pressed={value === v}
          className={`min-h-9 cursor-pointer rounded-xl px-3 text-sm font-semibold transition-all duration-200 ${value === v ? "brand-gradient text-white shadow" : "text-slate-600 hover:text-navy-800 dark:hover:text-white"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export const inputCls =
  "h-10 rounded-xl border border-slate-200 bg-surface/70 px-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-500 focus:border-orange-400 focus:ring-2 focus:ring-orange-200";
