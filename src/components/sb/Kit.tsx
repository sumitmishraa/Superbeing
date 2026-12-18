"use client";

/** Small shared pieces for the discovery, stack and retention features. */

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { PRODUCT_BY_SLUG, formatINR, type Product } from "@/data/products";
import { ROUTINE_META } from "@/data/truth/graph";
import { DISCLAIMER, isRecommendable, recommendableSlug } from "@/lib/compliance";
import { packAlt, plinthSrc } from "@/lib/media";
import { perDayLabel, perServe } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { track } from "@/lib/analytics";
import { shareOnWhatsApp } from "@/lib/api";
import { Icon, VegMark } from "@/components/ui";

/** A product's permitted claims, verbatim. The only place benefit copy comes from. */
export function ClaimList({ product, max }: { product: Product; max?: number }) {
  if (!isRecommendable(product)) return null;
  return (
    <ul className="space-y-1.5">
      {product.claims.slice(0, max ?? product.claims.length).map((c) => (
        <li key={c} className="flex gap-2 text-[0.9375rem] leading-snug text-charcoal">
          <Icon.Check className="mt-0.5 size-4 shrink-0 text-accent" />
          {c}
        </li>
      ))}
    </ul>
  );
}

export function SampleBadge({ label = "Sample data" }: { label?: string }) {
  // Hidden by CSS (.sample-badge) unless NEXT_PUBLIC_SHOW_SAMPLE_DATA=true or the shopper picks Truth mode (v9),
  // so anyone who wants to can see exactly which records are still examples.
  return (
    <span
      className="sample-badge items-center rounded-full border border-dashed border-graphite/60 px-2 py-0.5 text-[0.6875rem] font-medium tracking-wide text-graphite uppercase"
      data-always={process.env.NEXT_PUBLIC_SHOW_SAMPLE_DATA === "true" ? "" : undefined}
    >
      {label}
    </span>
  );
}

export function PreviewTag() {
  return <span className="inline-flex items-center rounded-full bg-charcoal px-2 py-0.5 text-[0.6875rem] font-medium tracking-wide text-snow uppercase">Preview</span>;
}

export function Disclaimer({ className = "" }: { className?: string }) {
  return <p className={`text-[0.8125rem] leading-relaxed text-graphite ${className}`}>{DISCLAIMER}</p>;
}

export function SectionHead({ kicker, title, sub, as: As = "h2", center, id }: { kicker?: string; title: string; sub?: string; as?: "h1" | "h2" | "h3"; center?: boolean; id?: string }) {
  return (
    <div className={center ? "text-center" : ""}>
      {kicker && <p className="font-display text-[0.9375rem] font-semibold text-accent">{kicker}</p>}
      <As id={id} className={`${As === "h1" ? "page-title" : "font-display text-[clamp(1.375rem,1.05rem+1vw,2rem)] leading-[1.1] font-bold tracking-[-0.03em] text-charcoal"} mt-1.5`}>{title}</As>
      {sub && <p className={`mt-2 max-w-[60ch] text-[1rem] text-body ${center ? "mx-auto" : ""}`}>{sub}</p>}
    </div>
  );
}

export type Tone = "good" | "neutral" | "warn" | "stop";
const TONE: Record<Tone, string> = {
  good: "bg-save-soft text-save",
  neutral: "bg-off text-charcoal",
  warn: "bg-[#fff4e0] text-[#8a5300]",
  stop: "bg-accent-soft text-accent",
};
export function Verdict({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.8125rem] font-semibold ${TONE[tone]}`}>{children}</span>;
}

/** Horizontal product row: pack, name, format, price per day and the right action. */
export function ProductMini({ slug, note, trial, children }: { slug: string; note?: string; trial?: boolean; children?: React.ReactNode }) {
  const p = PRODUCT_BY_SLUG[slug];
  const add = useStore((s) => s.addToCart);
  if (!p) return null;
  const live = recommendableSlug(slug);
  const meta = ROUTINE_META[slug];
  return (
    <div className="flex gap-3 rounded-xl border border-line bg-snow p-3">
      <Link href={`/products/${p.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-off sm:size-24">
        <Image src={plinthSrc(p)} alt={packAlt(p)} fill sizes="96px" className="object-cover" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/products/${p.slug}`} className="font-display text-[1.0625rem] font-semibold text-charcoal hover:text-accent">
            {p.name}
          </Link>
          <VegMark diet={p.diet} withText={false} />
        </div>
        <p className="text-[0.8125rem] text-graphite">
          {live ? (
            <>
              {meta ? `${meta.format === "softgel" ? "Softgel" : meta.format[0].toUpperCase() + meta.format.slice(1)} · ${meta.actions === 1 ? "once a day" : `${meta.actions}× a day`} · ` : ""}
              <span className="tnum">{perDayLabel(perServe(p, "standard"))}</span>
            </>
          ) : (
            "Coming soon"
          )}
        </p>
        {note && <p className="mt-1 text-[0.875rem] leading-snug text-body">{note}</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          {live ? (
            <>
              {trial && p.trialPack ? (
                <button type="button" className="btn btn-sm" onClick={() => (add(p.slug, { option: "trial" }), track("trial_add", { slug }))}>
                  Try {p.trialPack.packCount} · {formatINR(p.trialPack.price)}
                </button>
              ) : null}
              <button type="button" className={`btn btn-sm ${trial && p.trialPack ? "btn-outline" : ""}`} onClick={() => (add(p.slug), track("add_to_cart", { slug, from: "mini" }))}>
                Add · {formatINR(p.price)}
              </button>
            </>
          ) : (
            <Link href={`/products/${p.slug}`} className="btn btn-sm btn-outline">
              Notify me
            </Link>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

/** Accessible bottom sheet on phones, side panel on desktop. */
export function Sheet({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !ref.current) return;
      // Keep keyboard focus inside the open sheet (aria-modal): wrap from last to first and back.
      const f = [...ref.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === ref.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (at === last || !ref.current.contains(at))) {
        e.preventDefault();
        first.focus();
      }
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center lg:items-stretch lg:justify-end" role="presentation">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-charcoal/40" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        className={`relative max-h-[88svh] w-full overflow-y-auto overscroll-contain rounded-t-2xl bg-snow p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-xl outline-none lg:max-h-none lg:rounded-none lg:p-8 ${wide ? "lg:w-[560px]" : "lg:w-[460px]"}`}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={id} className="h-section">
            {title}
          </h2>
          <button type="button" className="icon-btn -mt-1 -mr-1 size-10" onClick={onClose} aria-label="Close">
            <Icon.Close className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** WhatsApp, copy link, native share and an Instagram-story image (Module 43). */
export function ShareRow({ text, url, story }: { text: string; url: string; story?: { title: string; lines: string[] } }) {
  const [copied, setCopied] = useState(false);
  const full = typeof window !== "undefined" ? new URL(url, location.origin).toString() : url;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };
  const storyImage = () => {
    if (!story) return;
    const c = document.createElement("canvas");
    c.width = 1080;
    c.height = 1920;
    const g = c.getContext("2d")!;
    g.fillStyle = "#5e9ff2";
    g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = "#ffffff";
    g.font = "700 88px Oswald, 'Arial Narrow', sans-serif";
    wrap(g, story.title.toUpperCase(), 90, 360, 900, 100);
    g.font = "400 46px Inter, system-ui, sans-serif";
    let y = 760;
    for (const line of story.lines.slice(0, 8)) y = wrap(g, "• " + line, 90, y, 900, 64) + 30;
    g.font = "600 40px Inter, system-ui, sans-serif";
    g.fillText("superbeing · every dose on the label", 90, 1800);
    const a = document.createElement("a");
    a.download = "superbeing-story.png";
    a.href = c.toDataURL("image/png");
    a.click();
    track("share", { kind: "story" });
  };
  return (
    <div className="flex flex-wrap gap-2">
      <a className="btn btn-sm" href={shareOnWhatsApp(`${text} ${full}`)} target="_blank" rel="noopener noreferrer" onClick={() => track("share", { kind: "whatsapp" })}>
        Share on WhatsApp
      </a>
      <button type="button" className="btn btn-sm btn-outline" onClick={copy}>
        {copied ? "Link copied" : "Copy link"}
      </button>
      {story && (
        <button type="button" className="btn btn-sm btn-outline" onClick={storyImage}>
          Story image
        </button>
      )}
    </div>
  );
}

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  const words = text.split(" ");
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > max && line) {
      g.fillText(line, x, y);
      line = w;
      y += lh;
    } else line = test;
  }
  g.fillText(line, x, y);
  return y + lh;
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-off/60 p-6 text-center">
      <p className="font-display text-[1.125rem] font-semibold text-charcoal">{title}</p>
      {children && <div className="mt-2 text-[0.9375rem] text-body">{children}</div>}
    </div>
  );
}
