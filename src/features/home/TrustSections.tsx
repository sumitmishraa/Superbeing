"use client";

import Image from "next/image";
import { useRef } from "react";
import { LIVE_PRODUCTS, doseCount, formatINR } from "@/data/products";
import { TRUST_MEDIA } from "@/lib/media";
import { gsap, reduceMotion, useGSAP } from "@/lib/gsap";
import { Icon } from "@/components/ui";

/**
 * Two v7 trust sections, after the Trimacare benchmark but built only from facts we can show:
 *  - FactCards: navy number cards with progress bars beside a photo of the product changing hands.
 *    Every number is computed from the catalogue (no surveys, no ratings, no "% of customers").
 *  - OneVsMany: a handful of separate pills against one Superbeing formula, with a V/s badge.
 *    Neutral, factual rows about format and labelling; no efficacy claims and no named competitor.
 */

/* ───────── Facts, all derived from the live range ───────── */

function rangeFacts() {
  const items = LIVE_PRODUCTS.flatMap((p) => p.formula.flatMap((g) => g.items));
  const disclosed = items.filter((i) => i.dose !== "Not disclosed").length;
  const actives = LIVE_PRODUCTS.map(doseCount);
  // Per-day cost rounds up so it is never understated.
  const perDay = LIVE_PRODUCTS.map((p) => ({ p, day: Math.ceil(p.price / p.days) })).sort((a, b) => a.day - b.day);
  return {
    pct: Math.round((disclosed / items.length) * 100),
    minActives: Math.min(...actives),
    maxActives: Math.max(...actives),
    cheapest: perDay[0],
  };
}

type Fact = { big: string; text: string; bar?: number };

export function FactCards() {
  const f = rangeFacts();
  const root = useRef<HTMLElement>(null);
  const facts: Fact[] = [
    { big: `${f.pct}%`, text: "of doses printed on the label, in every formula. No proprietary blends.", bar: f.pct },
    { big: `${f.minActives}–${f.maxActives}`, text: "actives in each formula, inside two capsules a day. Nothing to mix or measure." },
    {
      big: formatINR(f.cheapest.day),
      text: `a day, from. ${f.cheapest.p.name} at ${formatINR(f.cheapest.p.price)} for ${f.cheapest.p.days} days, GST included.`,
    },
  ];

  useGSAP(
    () => {
      if (reduceMotion()) return;
      gsap.from("[data-fact]", { y: 40, autoAlpha: 0, duration: 0.9, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
      gsap.from("[data-fact-bar]", { scaleX: 0, duration: 1.4, delay: 0.3, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-off" aria-labelledby="facts-title">
      {/* The photo fills the right half on wide screens and fades into the band, as a printed spread would. */}
      <div className="relative aspect-[16/10] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[56%]">
        <Image
          src={TRUST_MEDIA.couple.src}
          alt={TRUST_MEDIA.couple.alt}
          fill
          sizes="(min-width: 1024px) 56vw, 100vw"
          className="object-cover object-[60%_40%] lg:[mask-image:linear-gradient(90deg,transparent_0%,#000_28%)]"
        />
      </div>

      <div className="wrap section relative">
        <div className="max-w-[36rem]">
          <p className="eyebrow">The range in numbers</p>
          <h2 id="facts-title" className="h2-light mt-4">
            Simple to take. Easy to check.
          </h2>
          <ul className="mt-10 space-y-4">
            {facts.map((x) => (
              <li key={x.big} data-fact className="fact-card flex items-center gap-5 px-6 py-6 md:gap-7 md:px-8 md:py-7">
                <span className="tnum shrink-0 font-display text-[2.5rem] leading-none font-semibold tracking-[-0.03em] md:text-[3.25rem]">{x.big}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[1rem] leading-snug md:text-[1.125rem]">{x.text}</span>
                  {x.bar !== undefined && (
                    <span className="fact-bar mt-3 block max-w-[15rem]" role="img" aria-label={`${x.bar} percent`}>
                      <span data-fact-bar style={{ width: `${x.bar}%` }} />
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[0.8125rem] text-graphite">Counted from the six labels on this site. Vegetarian HPMC capsule shells, no titanium dioxide.</p>
        </div>
      </div>
    </section>
  );
}

/* ───────── One formula vs a handful ───────── */

export function OneVsMany() {
  const f = rangeFacts();
  const root = useRef<HTMLElement>(null);
  const many = ["A separate bottle for each nutrient", "Doses spread across several labels", "Several pills, often at different times of day"];
  const one = [`${f.minActives}–${f.maxActives} actives in one formula`, "Every dose printed on one label", "Two capsules a day", "Vegetarian shell, no titanium dioxide"];

  useGSAP(
    () => {
      if (reduceMotion()) return;
      const st = { trigger: root.current, start: "top 70%", once: true };
      gsap.from("[data-vs-left]", { x: -50, autoAlpha: 0, duration: 1, ease: "expo.out", scrollTrigger: st });
      gsap.from("[data-vs-right]", { x: 50, autoAlpha: 0, duration: 1, ease: "expo.out", scrollTrigger: st });
      gsap.from("[data-vs-badge]", { scale: 0, rotate: -90, duration: 0.8, delay: 0.4, ease: "back.out(1.8)", scrollTrigger: st });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="section overflow-x-clip bg-snow" aria-labelledby="vs-title">
      <div className="wrap">
        <div className="mx-auto max-w-[44rem] text-center">
          <h2 id="vs-title" className="h2-light">
            One formula, not a handful.
          </h2>
          <p className="lead mx-auto mt-4">Instead of a bottle for every nutrient, each Superbeing formula puts its actives into two capsules, with every dose on one label.</p>
        </div>

        <div className="relative mt-12 grid gap-4 md:mt-16 md:grid-cols-2 md:gap-0">
          <div data-vs-left className="flex flex-col items-center rounded-[2rem] px-6 pt-8 pb-10 text-center md:rounded-r-none md:px-12" style={{ background: "var(--vs-warm)" }}>
            <div className="relative size-44 overflow-hidden rounded-full shadow-[var(--shadow-lift)] md:size-56">
              <Image src={TRUST_MEDIA.pillsPalm.src} alt={TRUST_MEDIA.pillsPalm.alt} fill sizes="14rem" className="object-cover" />
            </div>
            <h3 className="mt-6 font-display text-[1.5rem] font-semibold text-charcoal md:text-[1.75rem]">A handful of bottles</h3>
            <ul className="mt-5 w-full max-w-[22rem] space-y-3 text-left text-body">
              {many.map((t) => (
                <li key={t} className="flex gap-3 border-b border-line pb-3">
                  <Icon.Minus className="mt-1 size-4 shrink-0 text-graphite" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <span data-vs-badge aria-hidden className="vs-badge absolute top-[7.5rem] left-1/2 z-[2] size-20 -translate-x-1/2 -translate-y-1/2 text-[1.5rem] max-md:hidden">
            V/s
          </span>

          <div data-vs-right className="fact-card flex flex-col items-center px-6 pt-8 pb-10 text-center md:rounded-l-none md:px-12">
            <div className="relative size-44 overflow-hidden rounded-full bg-[#e9f0fb] shadow-[var(--shadow-lift)] ring-4 ring-white/15 md:size-56">
              <Image src={TRUST_MEDIA.oneHer.src} alt={TRUST_MEDIA.oneHer.alt} fill sizes="14rem" className="object-cover" />
            </div>
            <h3 className="mt-6 font-display text-[1.5rem] font-semibold md:text-[1.75rem]">One Superbeing formula</h3>
            <ul className="mt-5 w-full max-w-[22rem] space-y-3 text-left">
              {one.map((t) => (
                <li key={t} className="flex gap-3 border-b border-white/15 pb-3">
                  <Icon.Check className="mt-1 size-4 shrink-0 text-sky-2" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
