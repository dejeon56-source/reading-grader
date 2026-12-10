import React, { useState, useEffect, useRef, useMemo } from "react";
import type { ReactNode } from "react";
export { useState, useEffect, useRef, useMemo };
export type { ReactNode };

const v = (n: string) => `var(--${n})`;
const THEME = {
  bg: { base: v("bg") },
  border: { default: v("border"), strong: v("border-strong") },
  fill: { accentSubtle: v("accent-subtle"), secondary: v("fill2") },
  font: { family: v("font") },
  radius: { md: "8px", lg: "12px", xl: "16px" },
  text: { primary: v("text"), secondary: v("text2"), tertiary: v("text3"), accentDeep: v("accent-deep"), danger: v("danger"), success: v("success"), warning: v("warning") },
  weight: { regular: 400, semibold: 600 },
};
export function useGrokTheme() { return THEME; }

export function Page({ title, summary, children }: { title: string; summary?: string; children?: ReactNode }) {
  useEffect(() => { document.title = title; try { window.scrollTo(0, 0); } catch (e) { /* ignore */ } }, [title]);
  return (
    <main className="page">
      <header className="page-head"><h1>{title}</h1>{summary && <p className="summary">{summary}</p>}</header>
      {children}
    </main>
  );
}

export function Section({ heading, caption, collapsible, defaultOpen = true, id, children }: { heading?: string; caption?: string; collapsible?: boolean; defaultOpen?: boolean; id?: string; children?: ReactNode }) {
  const [open, setOpen] = useState<boolean>(collapsible ? defaultOpen : true);
  return (
    <section className="section" id={id}>
      {heading && (collapsible
        ? <button type="button" className="sec-toggle" onClick={() => setOpen(!open)} aria-expanded={open}><h2>{heading}</h2><span className="chev" aria-hidden="true">{open ? "▾" : "▸"}</span></button>
        : <h2>{heading}</h2>)}
      {caption && <div className="caption">{caption}</div>}
      {open && <div className="sec-body">{children}</div>}
    </section>
  );
}

export function Text({ children }: { children?: ReactNode }) { return <p className="text">{children}</p>; }

const ICONS: Record<string, string> = { play: "▶", refresh: "↻" };
export function Button({ label, onClick, variant, icon, disabled }: { label: string; onClick?: () => void; variant?: "primary" | "quiet" | string; icon?: string; disabled?: boolean }) {
  return (
    <button type="button" className={`btn ${variant === "primary" ? "btn-primary" : variant === "quiet" ? "btn-quiet" : ""}`} disabled={disabled} onClick={onClick}>
      {icon && ICONS[icon] && <span className="btn-icon" aria-hidden="true">{ICONS[icon]}</span>}{label}
    </button>
  );
}

let uid = 0;
export function Input({ label, value, onChange, placeholder, type, action }: { label?: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; action?: { label: string; onClick: () => void } }) {
  const [id] = useState(() => `in${++uid}`);
  return (
    <div className="field">
      {label && <label htmlFor={id}>{label}</label>}
      <div className="field-row">
        <input id={id} type={type || "text"} inputMode={type === "number" ? "numeric" : undefined} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && action) action.onClick(); }} />
        {action && <button type="button" className="btn btn-primary" onClick={action.onClick}>{action.label}</button>}
      </div>
    </div>
  );
}

export function Select({ label, options, value, onChange }: { label?: string; options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  const [id] = useState(() => `sel${++uid}`);
  return (
    <div className="field">
      {label && <label htmlFor={id}>{label}</label>}
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export function Segmented({ options, value, onChange }: { options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="seg" role="radiogroup">
      {options.map((o) => <button key={o.value} type="button" role="radio" aria-checked={o.value === value} className={o.value === value ? "on" : ""} onClick={() => onChange(o.value)}>{o.label}</button>)}
    </div>
  );
}

type Cell = string | number | { text: string; tone?: string } | React.ReactElement;
export function Table({ columns, rows, align }: { columns: string[]; rows: Cell[][]; align?: string[] }) {
  const ta = (i: number) => (align && align[i] === "end" ? "right" : "left") as "left" | "right";
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{columns.map((c, i) => <th key={i} style={{ textAlign: ta(i) }}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, ri) => <tr key={ri}>{r.map((c, ci) => {
          if (React.isValidElement(c)) return <td key={ci} style={{ textAlign: ta(ci) }}>{c}</td>;
          const o = (typeof c === "object" && c !== null ? c : { text: String(c) }) as { text: string; tone?: string };
          return <td key={ci} style={{ textAlign: ta(ci) }} className={o.tone ? `tone-${o.tone}` : ""}>{o.text}</td>;
        })}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function Bars({ bars }: { bars: { label: string; value: number; display?: string; meta?: string }[] }) {
  return (
    <div className="bars">
      {bars.map((b, i) => (
        <div key={i} className="bar">
          <div className="bar-top"><span>{b.label}</span><span className="bar-val">{b.display ?? b.value}{b.meta ? <span className="muted"> · {b.meta}</span> : null}</span></div>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.max(0, Math.min(100, b.value))}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

export function Metrics({ metrics }: { metrics: { value: string; label: string; detail?: string }[] }) {
  return (
    <div className="metrics">
      {metrics.map((m, i) => <div key={i} className="metric"><div className="m-val">{m.value}</div><div className="m-label">{m.label}</div>{m.detail && <div className="m-detail">{m.detail}</div>}</div>)}
    </div>
  );
}

export function Steps({ steps }: { steps: { title: string; detail?: string }[] }) {
  return (
    <ol className="steps">
      {steps.map((s, i) => <li key={i}><span className="step-n">{i + 1}</span><div><div className="step-t">{s.title}</div>{s.detail && <div className="step-d">{s.detail}</div>}</div></li>)}
    </ol>
  );
}

export function BulletList({ items }: { items: ReactNode[] }) { return <ul className="list">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>; }
export function NumberedList({ items }: { items: ReactNode[] }) { return <ol className="list">{items.map((x, i) => <li key={i}>{x}</li>)}</ol>; }

export function Callout({ tone, lead, children }: { tone?: string; lead?: string; children?: ReactNode }) {
  return <div className={`callout ${tone ? `callout-${tone}` : ""}`}>{lead && <div className="callout-lead">{lead}</div>}<div>{children}</div></div>;
}

export function CodeBlock({ maxHeight, children }: { maxHeight?: number; children?: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const text = String(children ?? "");
  const copy = () => {
    const done = () => { setCopied(true); setTimeout(() => setCopied(false), 1500); };
    try { navigator.clipboard.writeText(text).then(done, () => fallback()); } catch (e) { fallback(); }
    function fallback() { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) { /* ignore */ } ta.remove(); }
  };
  return (
    <div className="code">
      <pre style={{ maxHeight }}>{text}</pre>
      <button type="button" className="btn code-copy" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
    </div>
  );
}

export function LineChart({ points, ceiling, floor, format, labels }: { points: { label: string; value: number }[]; ceiling?: number; floor?: number; format?: (v: number) => string; labels?: string[] }) {
  const W = 600, H = 200, P = 36;
  const hi = ceiling ?? Math.max(...points.map((p) => p.value), 1), lo = floor ?? 0;
  const x = (i: number) => (points.length <= 1 ? W / 2 : P + (i * (W - 2 * P)) / (points.length - 1));
  const y = (val: number) => H - P / 1.5 - ((val - lo) / Math.max(1e-6, hi - lo)) * (H - P * 1.3);
  const fmt = format || ((n: number) => String(n));
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.value)}`).join(" ");
  return (
    <figure className="chart">
      {labels && labels[0] && <figcaption>{labels[0]}</figcaption>}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={labels ? labels[0] : "chart"}>
        <line x1={P} x2={W - P} y1={y(lo)} y2={y(lo)} className="axis" />
        <path d={d} className="line" fill="none" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(p.value)} r={5} className="dot" />
            <text x={x(i)} y={y(p.value) - 10} textAnchor="middle" className="pt">{fmt(p.value)}</text>
            <text x={x(i)} y={H - 4} textAnchor="middle" className="xl">{p.label}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}

export function Rows({ rows }: { rows: { title: string; detail?: string; meta?: string; status?: { label: string; tone?: string } }[] }) {
  return (
    <div className="rows">
      {rows.map((r, i) => (
        <div key={i} className="row">
          <div className="row-main"><div className="row-t">{r.title}</div>{r.detail && <div className="row-d">{r.detail}</div>}{r.meta && <div className="row-m">{r.meta}</div>}</div>
          {r.status && <span className={`pill ${r.status.tone ? `tone-${r.status.tone}` : ""}`}>{r.status.label}</span>}
        </div>
      ))}
    </div>
  );
}
