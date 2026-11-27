"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FREE_SHIPPING_AT, LIVE_PRODUCTS, NEED_BY_ID, PRODUCT_BY_SLUG, type Product } from "@/data/products";
import { TURN_FRAMES, doseFor, ingredientImage, packAlt, packSrc, turnSrc } from "@/lib/media";
import { perDayLabel, perServe } from "@/lib/pricing";
import { gsap, reduceMotion, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";

/**
 * Home hero. Left: the promise, two actions and the three answers people look for first.
 * Right: a dark product stage (the 30% evergreen) where the pack turns by itself and turns under
 * your finger (36 pre-rendered frames on a canvas), its key ingredients orbit it with their real
 * doses, and four needs take turns on stage. Each tab carries its own price per day and Add to cart.
 * No scroll-jacking. Reduced motion: still pack, still chips, no auto-advance.
 */

const LINEUP = ["bloat-gut-reset", "hydra-move", "night-recovery-magnesium", "stresscalm-nutrition"]
  .map((s) => PRODUCT_BY_SLUG[s])
  .filter((p): p is Product => !!p && p.status === "live");
const TRIAL_FROM = Math.min(...LIVE_PRODUCTS.flatMap((p) => (p.trialPack ? [p.trialPack.price] : [])));
const SLIDE_MS = 6500;

export function PackHero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const spin = useRef({ target: 0, dragging: false });
  const cache = useRef(new Map<string, HTMLImageElement[]>());
  const paused = useRef(false);
  const [idx, setIdx] = useState(0);
  const add = useStore((s) => s.addToCart);
  const p = LINEUP[idx];
  const need = NEED_BY_ID[p.need];
  const chips = p.keyIngredients.slice(0, 4);

  // Canvas turntable: spins slowly on its own, turns under drag (see onDown/onMove below).
  useEffect(() => {
    const el = canvas.current;
    if (!el || reduceMotion()) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    let frames = cache.current.get(p.slug);
    if (!frames) {
      frames = [...Array(TURN_FRAMES).keys()].map((i) => {
        const img = new window.Image();
        img.decoding = "async";
        img.src = turnSrc(p, i);
        return img;
      });
      cache.current.set(p.slug, frames);
    }
    const list = frames;
    let current = spin.current.target;
    let drawn = -1;
    let raf = 0;
    el.setAttribute("data-ready", "false");
    const size = () => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      el.width = Math.round(r.width * dpr);
      el.height = Math.round(r.height * dpr);
      drawn = -1;
    };
    const tick = () => {
      if (!spin.current.dragging) spin.current.target += 0.11;
      current += (spin.current.target - current) * 0.16;
      const i = ((Math.round(current) % TURN_FRAMES) + TURN_FRAMES) % TURN_FRAMES;
      const img = list[i];
      if (i !== drawn && img.complete && img.naturalWidth) {
        const s = Math.min(el.width / img.naturalWidth, el.height / img.naturalHeight);
        const w = img.naturalWidth * s;
        const h = img.naturalHeight * s;
        ctx.clearRect(0, 0, el.width, el.height);
        ctx.drawImage(img, (el.width - w) / 2, (el.height - h) / 2, w, h);
        drawn = i;
        el.setAttribute("data-ready", "true");
      }
      raf = requestAnimationFrame(tick);
    };
    size();
    window.addEventListener("resize", size);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, [p]);


  // Auto-advance, paused while the pointer is on the stage, while dragging, or in a hidden tab.
  useEffect(() => {
    if (reduceMotion()) return;
    const t = window.setInterval(() => {
      if (!paused.current && !spin.current.dragging && document.visibilityState === "visible") setIdx((n) => (n + 1) % LINEUP.length);
    }, SLIDE_MS);
    return () => window.clearInterval(t);
  }, []);

  // Entrance: headline lines rise from their masks, the stage opens, chips pop in.
  useGSAP(
    () => {
      if (reduceMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from("[data-line] > span", { yPercent: 110, duration: 1.2, stagger: 0.09 }, 0.05)
        .from("[data-fade]", { autoAlpha: 0, y: 18, duration: 0.9, stagger: 0.07 }, 0.45)
        .from(stage.current, { clipPath: "inset(18% 10% 18% 10% round 2rem)", duration: 1.4, ease: "expo.inOut" }, 0)
        .from("[data-pack-wrap]", { scale: 0.7, autoAlpha: 0, duration: 1.4 }, 0.5);
      // Scroll away: the stage drifts up a little slower than the page.
      gsap.to(stage.current, { yPercent: -6, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      // Pointer tilt on desktop only.
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (pointer: fine)", () => {
        const rx = gsap.quickTo(stage.current, "rotationX", { duration: 0.8, ease: "power3" });
        const ry = gsap.quickTo(stage.current, "rotationY", { duration: 0.8, ease: "power3" });
        const move = (e: PointerEvent) => {
          const r = stage.current!.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 6);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
        };
        const leave = () => (rx(0), ry(0));
        stage.current!.addEventListener("pointermove", move);
        stage.current!.addEventListener("pointerleave", leave);
        return () => {
          stage.current?.removeEventListener("pointermove", move);
          stage.current?.removeEventListener("pointerleave", leave);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Ingredient chips orbit the pack on a tilted ellipse, passing behind it (smaller, dimmer) and in front.
  useGSAP(
    () => {
      const els = gsap.utils.toArray<HTMLElement>("[data-chip]");
      if (!els.length) return;
      gsap.from(els, { autoAlpha: 0, scale: 0.6, duration: 0.8, stagger: 0.08, ease: "back.out(1.7)" });
      let a = 0;
      const place = () => {
        const w = stage.current?.clientWidth ?? 600;
        const rx = Math.min(w * 0.36, 260);
        const ry = rx * 0.34;
        els.forEach((el, i) => {
          const t = a + (i / els.length) * Math.PI * 2;
          const depth = (Math.sin(t) + 1) / 2; // 0 behind … 1 in front
          gsap.set(el, { x: Math.cos(t) * rx, y: Math.sin(t) * ry, scale: 0.78 + depth * 0.28, zIndex: depth > 0.5 ? 30 : 5, opacity: 0.55 + depth * 0.45 });
        });
      };
      place();
      if (reduceMotion()) return;
      const tick = () => {
        a += 0.0035;
        place();
      };
      gsap.ticker.add(tick);
      return () => gsap.ticker.remove(tick);
    },
    { scope: stage, dependencies: [p.slug], revertOnUpdate: true },
  );

  // Drag (mouse or finger) to turn the pack: 1 frame per 9px.
  const drag = useRef<{ x: number; t: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, t: spin.current.target };
    spin.current.dragging = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (drag.current) spin.current.target = drag.current.t - (e.clientX - drag.current.x) / 9;
  };
  const onUp = () => {
    drag.current = null;
    spin.current.dragging = false;
  };

  return (
    <section ref={root} className="relative overflow-hidden bg-snow" aria-labelledby="hero-title">
      <div className="wrap-wide grid min-h-[calc(100svh-var(--header-h))] items-center gap-10 pt-8 pb-12 lg:grid-cols-12 lg:gap-8 lg:py-10">
        <div className="lg:col-span-6 xl:col-span-5">
          <p data-fade className="inline-flex items-center gap-2 rounded-full border border-line bg-snow px-3 py-1.5 text-[0.8125rem] text-charcoal">
            <span className="size-1.5 rounded-full bg-haldi" aria-hidden />
            {LIVE_PRODUCTS.length} formulas · every dose printed
          </p>
          <h1 id="hero-title" className="h-hero mt-6 text-[clamp(3rem,1.4rem+5.2vw,6.75rem)] text-charcoal">
            <span data-line className="block overflow-hidden pb-[0.06em]">
              <span className="block">Nutrition that</span>
            </span>
            <span data-line className="block overflow-hidden pb-[0.06em]">
              <span className="block">
                shows its <em className="font-serif text-accent">work.</em>
              </span>
            </span>
          </h1>
          <p data-fade className="mt-6 max-w-[34rem] text-[1.0625rem] leading-relaxed text-body md:text-[1.125rem]">
            One formula for one specific need, with every active and its exact dose on the front of the label. Start with three questions, or pick a need.
          </p>
          <div data-fade className="mt-8 flex flex-wrap gap-3">
            <Link href="/find" className="btn !min-h-14 !px-7 !text-base">
              Find my fit in 3 questions
            </Link>
            <Link href="/shop" className="btn btn-outline !min-h-14 !px-7 !text-base">
              Shop all formulas
            </Link>
          </div>
          <ul data-fade className="mt-9 grid max-w-[34rem] grid-cols-3 gap-4 border-t border-line pt-5 text-[0.8125rem] leading-snug text-graphite">
            <li>
              <strong className="block text-[0.9375rem] text-charcoal">Free delivery</strong>over ₹{FREE_SHIPPING_AT.toLocaleString("en-IN")}
            </li>
            <li>
              <strong className="block text-[0.9375rem] text-charcoal">UPI first</strong>or cash on delivery
            </li>
            <li>
              <strong className="block text-[0.9375rem] text-charcoal">Trial packs</strong>
              {Number.isFinite(TRIAL_FROM) ? `from ₹${TRIAL_FROM}` : "on most formulas"}
            </li>
          </ul>
        </div>

        <div className="lg:col-span-6 xl:col-span-7 [perspective:1400px]">
          <div
            ref={stage}
            className="grain relative h-[min(64svh,560px)] overflow-hidden rounded-[2rem] bg-night [transform-style:preserve-3d] lg:h-[min(76svh,720px)]"
            onPointerEnter={() => (paused.current = true)}
            onPointerLeave={() => (paused.current = false)}
            aria-roledescription="carousel"
            aria-label="Formulas on stage"
          >
            {/* Need-coloured glow behind the pack */}
            <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
              <div className="aspect-square w-[78%] max-w-[560px] rounded-full opacity-60 blur-[70px] transition-[background-color] duration-1000" style={{ backgroundColor: need.colour }} />
            </div>
            {/* Orbit guides */}
            <svg aria-hidden viewBox="0 0 600 220" className="pointer-events-none absolute top-1/2 left-1/2 w-[min(92%,640px)] -translate-x-1/2 -translate-y-[38%] opacity-30">
              <ellipse cx="300" cy="110" rx="290" ry="98" fill="none" stroke="#f7f4ee" strokeDasharray="2 8" />
              <ellipse cx="300" cy="110" rx="220" ry="74" fill="none" stroke="#f7f4ee" strokeOpacity=".5" />
            </svg>

            <p className="absolute top-5 left-5 z-40 rounded-full bg-snow/10 px-3 py-1.5 text-[0.75rem] text-snow/85 backdrop-blur" aria-live="polite">
              {need.name}
            </p>
            <p className="absolute top-5 right-5 z-40 hidden items-center gap-2 text-[0.75rem] text-snow/60 sm:flex" aria-hidden>
              <span className="inline-block h-px w-6 bg-snow/40" /> Drag to turn
            </p>

            {/* Pack + orbiting ingredients */}
            <div className="absolute inset-x-0 top-[6%] bottom-[30%] grid place-items-center">
              <div className="absolute grid place-items-center">
                {chips.map((k) => (
                  <div key={`${p.slug}-${k}`} data-chip className="absolute flex items-center gap-2 rounded-full bg-snow/95 py-1 pr-3.5 pl-1 whitespace-nowrap shadow-[0_12px_30px_-12px_rgba(0,0,0,.6)]">
                    <span className="relative size-8 overflow-hidden rounded-full bg-off">
                      <Image src={ingredientImage(k)} alt="" fill sizes="32px" className="object-cover" />
                    </span>
                    <span className="text-[0.75rem] leading-tight text-charcoal">
                      <span className="block max-w-[9rem] truncate font-semibold">{k.replace(/®|™/g, "")}</span>
                      {doseFor(p, k) && <span className="tnum block text-graphite">{doseFor(p, k)}</span>}
                    </span>
                  </div>
                ))}
              </div>
              <div
                data-pack-wrap
                className="relative z-20 aspect-[4/5] h-full max-h-[440px] cursor-grab touch-pan-y active:cursor-grabbing"
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
              >
                <Image key={p.slug} src={packSrc(p, "front")} alt={packAlt(p)} fill priority={idx === 0} sizes="(min-width:1024px) 30vw, 60vw" className="object-contain drop-shadow-[0_40px_50px_rgba(0,0,0,.45)]" data-pack={p.slug} />
                <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full opacity-0 drop-shadow-[0_40px_50px_rgba(0,0,0,.45)] transition-opacity duration-500 data-[ready=true]:opacity-100" />
              </div>
            </div>

            {/* Buy row + need tabs */}
            <div className="absolute inset-x-0 bottom-0 z-40 p-4 sm:p-5">
              <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl bg-snow p-4 sm:flex-nowrap">
                <div className="min-w-0">
                  <p className="truncate font-display text-[1.25rem] leading-tight font-bold text-charcoal">{p.name}</p>
                  <p className="tnum mt-0.5 text-[0.8125rem] text-graphite">
                    ₹{p.price.toLocaleString("en-IN")} · {p.packCount} · {perDayLabel(perServe(p, "standard"))}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Link href={`/products/${p.slug}`} className="btn btn-outline btn-sm !min-h-11">
                    Details
                  </Link>
                  <button type="button" className="btn btn-sm !min-h-11" onClick={() => add(p.slug, { option: "standard", open: true })}>
                    Add to cart
                  </button>
                </div>
              </div>
              <div role="tablist" aria-label="Choose a need" className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
                {LINEUP.map((x, i) => (
                  <button
                    key={x.slug}
                    type="button"
                    role="tab"
                    aria-selected={i === idx}
                    onClick={() => setIdx(i)}
                    className={`relative shrink-0 overflow-hidden rounded-full px-4 py-2 text-[0.8125rem] transition-colors ${i === idx ? "bg-snow text-charcoal" : "bg-snow/10 text-snow/80 hover:bg-snow/20"}`}
                  >
                    {NEED_BY_ID[x.need].short}
                    {i === idx && <span key={idx} aria-hidden className="hero-progress absolute inset-x-3 bottom-1 h-0.5 origin-left rounded-full bg-haldi" style={{ animationDuration: `${SLIDE_MS}ms` }} />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
