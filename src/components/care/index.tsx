"use client";

/**
 * v10 "Care" kit: the shared pieces of the redesigned product page and tool pages.
 * Styling lives in src/app/care.css (scoped under .care). Rules every piece follows:
 *  - no eyebrow labels, no hairlines, no resting shadows, no gradients, sentence case;
 *  - decoration carries data-decor (Minimal mode hides it); story blocks carry data-optional (Express folds them);
 *  - motion uses the existing data-rise / data-split layer or the .c-enter class, both off in still modes;
 *  - copy is plain and checked by the compliance linter (src/data/copy, linted in v9.test.ts).
 */

import Image from "next/image";
import Link from "next/link";
import { useId } from "react";
import type { Crumb } from "@/components/sb/PageHeader";
import { TRUST } from "@/data/copy/care";

/* ───────────── Page shell ───────────── */

/** Wrap a redesigned page in the care scope. Everything inside gets the care tokens and classes. */
export function Care({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`care ${className}`}>{children}</div>;
}

function Crumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-[0.875rem] text-graphite">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {crumbs.map((c, i) => (
          <li key={c.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {c.href ? (
              <Link href={c.href} className="transition-colors hover:text-accent">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-charcoal">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * The first screen of every tool: what it is (h1), what it does for you (one sentence), how long it
 * takes and what it costs (meta), and the one action. A real photograph fills the other half.
 */
export function ToolHero({
  title,
  lead,
  image,
  crumbs,
  meta,
  children,
  id = "page-title",
}: {
  title: string;
  lead: React.ReactNode;
  image: { src: string; alt: string; position?: string };
  crumbs?: Crumb[];
  /** Short facts under the lead, e.g. ["About 30 seconds", "Free", "Nothing is added to your bag"]. */
  meta?: string[];
  /** The action(s). */
  children?: React.ReactNode;
  id?: string;
}) {
  return (
    <header className="wrap grid items-center gap-6 pt-5 pb-10 md:pt-8 lg:grid-cols-12 lg:gap-10 lg:pb-16" aria-labelledby={id}>
      <div className="flex flex-col justify-center lg:col-span-6 lg:py-6">
        {crumbs && crumbs.length > 0 && <Crumbs crumbs={crumbs} />}
        <h1 key={title} id={id} className="c-display max-w-[14ch]" data-split>
          {title}
        </h1>
        <div className="c-lead mt-5" data-rise>
          {lead}
        </div>
        {meta && meta.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.9375rem] font-medium text-charcoal" data-rise="0.05">
            {meta.map((m) => (
              <li key={m} className="flex items-center gap-2">
                <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                {m}
              </li>
            ))}
          </ul>
        )}
        {children && (
          <div className="mt-7 flex flex-wrap items-center gap-3" data-rise="0.1">
            {children}
          </div>
        )}
      </div>
      <div className="c-media order-first aspect-[4/3] w-full lg:order-none lg:col-span-6 lg:aspect-auto lg:h-[min(78svh,46rem)] lg:justify-self-end" data-reveal="clip" data-decor>
        <Image src={image.src} alt={image.alt} fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" style={{ objectPosition: image.position ?? "center" }} />
      </div>
    </header>
  );
}

/** A section heading with an optional one-line intro. No eyebrow, ever. */
export function CareHead({ title, lead, id, className = "" }: { title: string; lead?: React.ReactNode; id?: string; className?: string }) {
  return (
    <div className={className}>
      <h2 id={id} className="c-h2 max-w-[22ch]" data-split>
        {title}
      </h2>
      {lead && (
        <p className="c-lead mt-3" data-rise>
          {lead}
        </p>
      )}
    </div>
  );
}

/* ───────────── The label slip ───────────── */

export function Slip({ children, className = "", label }: { children: React.ReactNode; className?: string; label?: string }) {
  return (
    <div className={`c-slip ${className}`} role={label ? "group" : undefined} aria-label={label}>
      {children}
    </div>
  );
}

export function SlipHead({ children }: { children: React.ReactNode }) {
  return <p className="c-slip-head">{children}</p>;
}

/** One line on the slip: what, dotted leader, value. `hint` sits under the label in the soft ink. */
export function SlipRow({ label, value, hint, emphasis }: { label: React.ReactNode; value: React.ReactNode; hint?: React.ReactNode; emphasis?: "save" }) {
  return (
    <div className="c-row">
      <span className="min-w-0">
        {label}
        {hint && <span className="c-row-hint">{hint}</span>}
      </span>
      <span className="c-lead-dots" aria-hidden />
      <span className={`c-row-value ${emphasis === "save" ? "text-save" : ""}`}>{value}</span>
    </div>
  );
}

export function SlipTotal({ label, value }: { label: React.ReactNode; value: React.ReactNode }) {
  return (
    <div className="c-total">
      <span>{label}</span>
      <span className="c-num">{value}</span>
    </div>
  );
}

/* ───────────── Controls ───────────── */

export type SegOption<T extends string | number> = { value: T; label: React.ReactNode; sub?: React.ReactNode; aria?: string };

/** A segmented single choice (radiogroup). Arrow keys move the choice, as a radio group should. */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
  className = "",
}: {
  options: SegOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  const onKey = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const j = (i + d + options.length) % options.length;
    onChange(options[j].value);
    (e.currentTarget.parentElement?.children[j] as HTMLElement | undefined)?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className={`c-seg ${className}`}>
      {options.map((o, i) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          aria-label={o.aria}
          tabIndex={o.value === value ? 0 : -1}
          onClick={() => onChange(o.value)}
          onKeyDown={(e) => onKey(e, i)}
        >
          <span>{o.label}</span>
          {o.sub && <span className="c-num text-[0.8125rem] font-medium opacity-80">{o.sub}</span>}
        </button>
      ))}
    </div>
  );
}

/** A native drawer. Use it for detail a buyer may want but should not have to read. */
export function Reveal({ summary, children, defaultOpen, id, className = "" }: { summary: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean; id?: string; className?: string }) {
  return (
    <details className={`c-reveal ${className}`} open={defaultOpen} id={id}>
      <summary>{summary}</summary>
      <div className="c-reveal-body">{children}</div>
    </details>
  );
}

/* ───────────── Figures ───────────── */

/**
 * A ring that fills toward a target. `value` and `target` in the same unit. The number in the middle is
 * the real value; the ring caps at 100% so going over never draws past the circle.
 */
export function RingMeter({
  value,
  target,
  unit,
  label,
  size = 168,
  tone = "accent",
  caption,
}: {
  value: number;
  target: number;
  unit: string;
  label: string;
  size?: number;
  tone?: "accent" | "save" | "deep";
  caption?: React.ReactNode;
}) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const pct = target > 0 ? Math.max(0, Math.min(1, value / target)) : 0;
  const stroke = tone === "save" ? "var(--save)" : tone === "deep" ? "var(--charcoal)" : "var(--accent)";
  const id = useId();
  return (
    <figure className="flex flex-col items-center text-center" aria-labelledby={id}>
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`${label}: ${round(value)} of ${round(target)} ${unit}`}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--off)" strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={stroke}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          transform="rotate(-90 50 50)"
          style={{ transition: "stroke-dashoffset .7s var(--ease-out)" }}
        />
        <text x="50" y="48" textAnchor="middle" className="c-num" style={{ font: "650 22px var(--font-display)", fill: "var(--charcoal)" }}>
          {round(value)}
        </text>
        <text x="50" y="64" textAnchor="middle" style={{ font: "500 9px var(--font-sans)", fill: "var(--graphite)" }}>
          of {round(target)} {unit}
        </text>
      </svg>
      <figcaption id={id} className="mt-2">
        <span className="c-h3 block">{label}</span>
        {caption && <span className="c-note mt-1 block">{caption}</span>}
      </figcaption>
    </figure>
  );
}

function round(n: number) {
  return n >= 10 ? Math.round(n) : Math.round(n * 10) / 10;
}

/** A horizontal meter (budget used, votes, progress). */
export function Bar({ value, max, label, tone = "accent" }: { value: number; max: number; label: string; tone?: "accent" | "save" | "over" }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  const bg = tone === "save" ? "bg-save" : tone === "over" ? "bg-haldi" : "bg-accent";
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.round(value)} className="h-2.5 w-full overflow-hidden rounded-full bg-off">
      <div className={`h-full rounded-full ${bg}`} style={{ width: `${pct}%`, transition: "width .6s var(--ease-out)" }} />
    </div>
  );
}

/* ───────────── Bridges ───────────── */

/**
 * Every tool ends with one next step, so no page is a dead end. Deep navy field, real photo, one action
 * (and at most one quiet text link).
 */
export function NextStep({
  title,
  text,
  href,
  cta,
  image,
  secondary,
}: {
  title: string;
  text: React.ReactNode;
  href: string;
  cta: string;
  image?: { src: string; alt: string };
  secondary?: { href: string; label: string };
}) {
  const id = useId();
  return (
    <section className="wrap section-tight" aria-labelledby={id}>
      <div className={`c-deep grid overflow-hidden ${image ? "md:grid-cols-2" : ""}`}>
        <div className="flex flex-col justify-center gap-4 p-7 md:p-10 lg:p-14">
          <h2 id={id} className="c-h2 max-w-[18ch]">
            {title}
          </h2>
          <p className="c-lead">{text}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href={href} className="btn btn-light">
              {cta}
            </Link>
            {secondary && (
              <Link href={secondary.href} className="c-link">
                {secondary.label}
              </Link>
            )}
          </div>
        </div>
        {image && (
          <div className="relative min-h-[240px] md:min-h-[380px]" data-decor>
            <Image src={image.src} alt={image.alt} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Four plain promises, each linking to where it is written down in full. Set as text in columns,
 * no icons and no boxes: the facts are the design.
 */
export function TrustStrip({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <section className={`wrap section-tight ${className}`} aria-labelledby={id}>
      <div className="grid gap-8 lg:grid-cols-12">
        <h2 id={id} className="c-h3 lg:col-span-3">
          {TRUST.title}
        </h2>
        <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4">
          {TRUST.items.map((t) => (
            <li key={t.title}>
              <p className="text-[1.0625rem] leading-snug font-semibold text-charcoal">{t.title}</p>
              <p className="c-note mt-1">{t.text}</p>
              <Link href={t.href} className="c-link mt-2 inline-block text-[0.9375rem]">
                {t.link}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
