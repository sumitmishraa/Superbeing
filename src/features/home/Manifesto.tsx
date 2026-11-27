"use client";

import { useRef } from "react";
import { FREE_SHIPPING_AT, LIVE_PRODUCTS } from "@/data/products";
import { DELIVERY_FEE } from "@/lib/pricing";
import { gsap, reduceMotion, SplitText, useGSAP } from "@/lib/gsap";

/**
 * Three small home sections that carry the brand voice between the commerce blocks:
 *  - TrustRow: the four answers people look for before they buy (delivery, payment, label, trial).
 *  - Manifesto: a paragraph whose lines fill with ink as you read (after Vaonis).
 *  - CurvedMarquee: label facts set on a curve, pushed by scroll speed (after Henrietta).
 */

const TRIAL_FROM = Math.min(...LIVE_PRODUCTS.flatMap((p) => (p.trialPack ? [p.trialPack.price] : [])));

const TRUST = [
  { k: "Delivery", v: `Free over ₹${FREE_SHIPPING_AT.toLocaleString("en-IN")}`, s: `₹${DELIVERY_FEE} below that. Pincode check at checkout.` },
  { k: "Payment", v: "UPI first", s: "Cards and wallets too. Cash on delivery +₹49. Prices include GST." },
  { k: "Label", v: "Every dose printed", s: "No proprietary blends. The back of the pack is the whole formula." },
  { k: "Start small", v: Number.isFinite(TRIAL_FROM) ? `Trial packs from ₹${TRIAL_FROM}` : "Trial packs", s: "Half the size, to see if the routine fits you." },
];

export function TrustRow() {
  return (
    <section aria-label="Before you buy" className="border-y border-line bg-snow">
      <ul className="wrap-wide grid grid-cols-2 lg:grid-cols-4">
        {TRUST.map((t, i) => (
          <li key={t.k} className={`py-6 pr-4 lg:py-8 ${i % 2 ? "pl-4 lg:pl-8" : "lg:pl-8"} ${i ? "lg:border-l" : ""} border-line ${i > 1 ? "border-t lg:border-t-0" : ""} ${i % 2 ? "border-l" : ""}`}>
            <p className="eyebrow">{t.k}</p>
            <p className="font-display mt-1 text-[1.375rem] leading-none font-bold tracking-[-0.02em] text-charcoal">{t.v}</p>
            <p className="mt-1.5 text-[0.8125rem] leading-snug text-graphite">{t.s}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Manifesto() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (reduceMotion()) return;
      const p = root.current?.querySelector<HTMLElement>("[data-fill]");
      if (!p) return;
      SplitText.create(p, {
        type: "lines",
        linesClass: "fill-line",
        autoSplit: true,
        onSplit: (self) =>
          gsap.fromTo(
            self.lines,
            { backgroundPositionX: "100%" },
            { backgroundPositionX: "0%", ease: "none", stagger: 0.5, scrollTrigger: { trigger: p, start: "top 75%", end: "bottom 45%", scrub: true } },
          ),
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="grain bg-off py-24 md:py-36" aria-label="Why Superbeing">
      <div className="wrap">
        <p className="eyebrow">Why we exist</p>
        <p data-fill className="font-display mt-6 max-w-[22ch] text-[clamp(2rem,1rem+3.6vw,4.5rem)] leading-[1] font-bold tracking-[-0.035em] text-charcoal">
          Most labels hide the dose behind a blend. Ours print every milligram, so you can check it, compare it, and decide you don&apos;t need it.
        </p>
        <p className="font-serif mt-8 max-w-[36rem] text-[1.25rem] text-body">Food first, always. A formula only when a need is specific.</p>
      </div>
    </section>
  );
}

const CURVE_TEXT = "Every dose on the label · No proprietary blends · Trial packs · From Bengaluru · ";

export function CurvedMarquee() {
  const root = useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      if (reduceMotion()) return;
      const tp = root.current?.querySelector("textPath");
      if (!tp) return;
      let offset = 0;
      let velocity = 0;
      let lastY = window.scrollY;
      const tick = () => {
        const y = window.scrollY;
        velocity += (y - lastY) * 0.02;
        lastY = y;
        velocity *= 0.92;
        offset = (offset - 0.04 - velocity) % 50;
        tp.setAttribute("startOffset", `${offset}%`);
      };
      gsap.ticker.add(tick);
      return () => gsap.ticker.remove(tick);
    },
    { scope: root },
  );
  return (
    <div className="overflow-hidden bg-accent text-snow" aria-hidden>
      <svg ref={root} viewBox="0 0 1600 220" className="block h-auto w-[140%] -translate-x-[14%]" preserveAspectRatio="none">
        <path id="sb-curve" d="M0,150 C400,30 1200,30 1600,150" fill="none" />
        <text className="font-display" style={{ fontSize: 64, fontWeight: 800, fontStretch: "75%", letterSpacing: "0.01em", textTransform: "uppercase" }} fill="currentColor">
          <textPath href="#sb-curve" startOffset="0%">
            {CURVE_TEXT.repeat(4)}
          </textPath>
        </text>
      </svg>
    </div>
  );
}
