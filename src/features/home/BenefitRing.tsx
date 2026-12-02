"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { LIVE_PRODUCTS, NEED_BY_ID, doseCount, type Product } from "@/data/products";
import { RING_FIGURE, doseFor, packAlt, packSrc } from "@/lib/media";
import { gsap, reduceMotion, useGSAP } from "@/lib/gsap";
import { Icon } from "@/components/ui";

/**
 * Benefit ring (v7 trust layer, after the Trimacare home page): a three-item accordion beside a flat
 * illustration of a person standing in a navy ring, with one badge on the ring per accordion item. Opening
 * an item lights its badge. Every word comes from the product data: approved claims, the printed doses and
 * the label's directions. Nothing here promises a result.
 *
 * Home: tabs switch between the live formulas. Product page: pass `product` for a single formula.
 */

type Item = { key: string; title: string; icon: React.ReactNode; body: React.ReactNode };

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-[46%]" aria-hidden>
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
      <circle cx="12" cy="12" r="3.2" />
    </svg>
  );
}
function FlaskIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-[46%]" aria-hidden>
      <path d="M9 3h6M10 3v6.2L4.8 18.1A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.9L14 9.2V3" />
      <path d="M7.5 15h9" />
    </svg>
  );
}
function CapsuleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-[46%]" aria-hidden>
      <rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)" />
      <path d="M9.6 8.6l4.8 6.8" />
      <circle cx="15.6" cy="10.4" r=".6" fill="currentColor" />
      <circle cx="17" cy="12" r=".6" fill="currentColor" />
    </svg>
  );
}

function itemsFor(p: Product): Item[] {
  return [
    {
      key: "supports",
      title: "What it supports",
      icon: <SparkIcon />,
      body: (
        <ul className="space-y-1.5">
          {p.claims.map((c) => (
            <li key={c} className="flex gap-2">
              <Icon.Check className="mt-1 size-4 shrink-0 opacity-80" />
              <span>{c}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: "inside",
      title: "What's inside",
      icon: <FlaskIcon />,
      body: (
        <>
          <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
            {p.keyIngredients.map((k) => {
              const dose = doseFor(p, k);
              return (
                <li key={k} className="flex items-baseline justify-between gap-3 border-b border-current/15 pb-1.5">
                  <span>{k}</span>
                  {dose && <span className="tnum shrink-0 font-semibold">{dose}</span>}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 opacity-80">{doseCount(p)} actives in all, and every dose is printed on the label.</p>
        </>
      ),
    },
    {
      key: "take",
      title: "How to take it",
      icon: <CapsuleIcon />,
      body: (
        <p>
          {p.howToTake} {p.packCount}, {p.days} days a bottle.
        </p>
      ),
    },
  ];
}

/** Badge spots on the ring band, left side, as angles in degrees (0 = right, counter-clockwise). */
const BADGE_ANGLES = [146, 180, 214];
const BAND_RADIUS = 39; // % of the ring box, halfway between the outer edge (50) and the inner disc (28)

function Ring({ p, active }: { p: Product; active: number }) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[34rem]" data-ring>
      <div className="absolute inset-0 rounded-full" style={{ background: "var(--ring-ink)" }} />
      <div className="absolute inset-[22%] rounded-full bg-surface" />
      {/* The figure is a mask, so its colour follows the theme. It stands taller than the inner disc, as in print. */}
      <div
        key={`fig-${p.line}`}
        aria-hidden
        className="absolute bottom-[3%] left-[35%] h-[88%] w-[34%] motion-safe:animate-[fadein_.6s_ease-out]"
        style={{
          background: "var(--ring-figure)",
          WebkitMaskImage: `url(${RING_FIGURE[p.line]})`,
          maskImage: `url(${RING_FIGURE[p.line]})`,
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "bottom center",
          maskPosition: "bottom center",
          WebkitMaskSize: "contain",
          maskSize: "contain",
        }}
      />
      <div key={`pack-${p.slug}`} className="absolute right-[2%] bottom-[2%] w-[30%] motion-safe:animate-[fadein_.6s_ease-out]">
        <Image src={packSrc(p)} alt={packAlt(p)} width={400} height={500} sizes="(min-width: 1024px) 11rem, 30vw" className="h-auto w-full drop-shadow-[0_18px_24px_rgb(3_40_89/0.28)]" />
      </div>
      {itemsFor(p).map((it, i) => {
        const a = (BADGE_ANGLES[i] * Math.PI) / 180;
        return (
          <span
            key={it.key}
            aria-hidden
            data-on={active === i}
            className="ring-badge absolute size-[19%]"
            // Centred with margins (percentages of the ring width), not translate: GSAP's entrance tween owns transform.
            style={{ left: `${50 + BAND_RADIUS * Math.cos(a)}%`, top: `${50 - BAND_RADIUS * Math.sin(a)}%`, marginLeft: "-9.5%", marginTop: "-9.5%" }}
          >
            {it.icon}
          </span>
        );
      })}
    </div>
  );
}

function Accordion({ p, open, setOpen }: { p: Product; open: number; setOpen: (i: number) => void }) {
  const uid = useId();
  return (
    <div className="mt-8 space-y-3">
      {itemsFor(p).map((it, i) => {
        const isOpen = open === i;
        const panel = `${uid}-panel-${i}`;
        const btn = `${uid}-btn-${i}`;
        return (
          <div key={it.key} className="acc-item" data-open={isOpen}>
            <h3>
              <button
                id={btn}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[1.0625rem] font-medium md:px-6 md:py-5 md:text-[1.1875rem]"
              >
                {it.title}
                <span className="acc-btn" aria-hidden>
                  <Icon.Plus className="size-4" />
                </span>
              </button>
            </h3>
            <div id={panel} role="region" aria-labelledby={btn} hidden={!isOpen} className="px-5 pb-5 text-[0.9375rem] leading-relaxed md:px-6 md:pb-6 md:text-[1rem]">
              {it.body}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function BenefitRing({ product }: { product?: Product }) {
  const products = product ? [product] : LIVE_PRODUCTS;
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState(0);
  const root = useRef<HTMLElement>(null);
  const p = products[Math.min(idx, products.length - 1)];
  const need = NEED_BY_ID[p.need];

  // The ring turns in once as it enters; the badges follow one by one.
  useGSAP(
    () => {
      if (reduceMotion()) return;
      const ring = root.current?.querySelector("[data-ring]");
      if (!ring) return;
      // One timeline, one trigger. Badges hand their transform back to CSS when done, so the active badge can grow.
      gsap
        .timeline({ scrollTrigger: { trigger: ring, start: "top 80%", once: true } })
        .from(ring, { rotate: -24, scale: 0.92, autoAlpha: 0, duration: 1.2, ease: "expo.out" })
        .from(ring.querySelectorAll(".ring-badge"), { autoAlpha: 0, scale: 0.4, duration: 0.6, stagger: 0.12, ease: "back.out(1.6)", clearProps: "transform,opacity,visibility" }, 0.35);
    },
    { scope: root },
  );

  return (
    <section ref={root} className="section overflow-x-clip bg-snow" aria-labelledby="ring-title">
      <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="min-w-0 lg:col-span-6 xl:col-span-5 xl:col-start-2">
          {products.length > 1 ? (
            <div role="tablist" aria-label="Choose a formula" className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
              {products.map((x, i) => (
                <button
                  key={x.slug}
                  type="button"
                  role="tab"
                  aria-selected={i === idx}
                  onClick={() => {
                    setIdx(i);
                    setOpen(0);
                  }}
                  className={`shrink-0 rounded-full border px-4 py-2 text-[0.875rem] font-medium transition-colors ${
                    i === idx ? "border-[var(--ring-ink)] bg-[var(--ring-ink)] text-white" : "border-line bg-surface text-charcoal hover:border-accent"
                  }`}
                >
                  {NEED_BY_ID[x.need].short}
                </button>
              ))}
            </div>
          ) : (
            <p className="eyebrow">{need.name}</p>
          )}

          <h2 id="ring-title" className="h2-light mt-6">
            {products.length > 1 ? "For the need you have, and the day you live." : "What this formula is for."}
          </h2>
          <p className="lead mt-4">
            <span className="font-semibold text-charcoal">{p.name}.</span> {p.forWho}
          </p>

          <Accordion key={p.slug} p={p} open={open} setOpen={setOpen} />

          {products.length > 1 && (
            <Link href={`/products/${p.slug}`} className="mt-6 inline-flex items-center gap-2 font-medium text-accent hover:underline">
              See the full {p.name} label
              <Icon.ChevronRight className="size-4" />
            </Link>
          )}
        </div>

        <div className="min-w-0 lg:col-span-6 xl:col-span-5">
          <Ring p={p} active={open} />
        </div>
      </div>
    </section>
  );
}
