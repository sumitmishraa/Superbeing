"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { NEED_BY_ID, PRODUCT_BY_SLUG, doseCount, formatINR } from "@/data/products";
import { doseFor, packAlt, packSrc } from "@/lib/media";
import { perDayLabel, perServe } from "@/lib/pricing";
import { isRecommendable } from "@/lib/compliance";
import { gsap, reduceMotion, useGSAP } from "@/lib/gsap";
import { AddToCart } from "@/components/ui/AddToCart";
import { Icon } from "@/components/ui/icons";

/**
 * Home hero (v6): a full-bleed product spotlight, after SuperYou's bold product banners. Each
 * slide is a cinematic Higgsfield scene (no pack in it) running edge to edge, with our real
 * transparent pack render layered on the scene's plinth, so the pack text is always exact. Around
 * the pack, the lead actives with the dose printed on the label. Left: who we are (the H1), the
 * everyday problem, the product, what it does, price per day and Add.
 * Slides change on their own every 4 s. Small dots and a pause button sit on the scene (WCAG 2.2.2);
 * keyboard focus inside and hidden tabs hold it too. Reduced motion: no autoplay, crossfade only.
 */

interface Slide {
  slug: string;
  problem: string;
  /** Text tone over the desktop scene. */
  tone: "light" | "dark";
  /** Plinth in the scene image, in % of the image: centre x, top surface from the bottom, pack height. */
  pack: { x: number; bottom: number; h: number };
  /** object-position for the scene on narrow screens, keeping the plinth in frame. */
  focus: string;
}

const SLIDES: Slide[] = [
  { slug: "hair-root", problem: "More hair in the brush?", tone: "light", pack: { x: 68.7, bottom: 38, h: 38 }, focus: "72% 50%" },
  { slug: "massbuild", problem: "Training hard, recovering slowly?", tone: "dark", pack: { x: 68.7, bottom: 31, h: 38 }, focus: "72% 50%" },
  { slug: "stresscalm-nutrition", problem: "Wired all day, tired at night?", tone: "light", pack: { x: 68.5, bottom: 29, h: 38 }, focus: "72% 50%" },
  { slug: "indian-vegetarian-complete", problem: "Gaps on a vegetarian plate?", tone: "light", pack: { x: 68, bottom: 30, h: 38 }, focus: "72% 50%" },
  { slug: "super-men-cleartone", problem: "Skin feeling dry or sun-stressed?", tone: "light", pack: { x: 66.5, bottom: 31, h: 38 }, focus: "72% 50%" },
  { slug: "women-monthly-nutrition", problem: "Low on iron through your cycle?", tone: "light", pack: { x: 67.2, bottom: 29, h: 38 }, focus: "72% 50%" },
];

const ITEMS = SLIDES.flatMap((s) => {
  const p = PRODUCT_BY_SLUG[s.slug];
  if (!isRecommendable(p) || p.status !== "live") return [];
  const chips = p.keyIngredients
    .map((k) => ({ name: k.replace(/[®™]/g, "").trim(), dose: doseFor(p, k) }))
    .filter((c): c is { name: string; dose: string } => !!c.dose)
    .slice(0, 3);
  return [{ ...s, p, chips }];
});

const SLIDE_S = 3.6; // + ~0.4 s entrance = a new slide every ~4 s
/** Scene images are 2000 × 1130. */
const SCENE_RATIO = 2000 / 1130;
/** Pack renders carry ~9% transparent space under the pack. */
const PACK_FOOT = 0.09;
// Callout spots around the pack (desktop): side and vertical position in % of the pack box.
const CHIP_SPOTS = [
  { side: "left", top: 18 },
  { side: "right", top: 40 },
  { side: "left", top: 66 },
] as const;

export function ProductHero() {
  const root = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const prev = useRef(0);
  const timer = useRef<gsap.core.Tween | null>(null);
  const held = useRef(false); // held by keyboard focus or a hidden tab (not by the button)
  const playingRef = useRef(true);
  const cur = ITEMS[idx];

  const go = (n: number) => setIdx(((n % ITEMS.length) + ITEMS.length) % ITEMS.length);

  // The stage is full-bleed, so its shape changes with the window and object-cover crops the scene
  // differently. Re-project each plinth from image space to stage space on resize.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const place = () => {
      const r = stage.clientWidth / Math.max(1, stage.clientHeight);
      stage.querySelectorAll<HTMLElement>("[data-pack-slot]").forEach((el, n) => {
        const s = ITEMS[n].pack;
        let x = s.x / 100;
        let top = 1 - s.bottom / 100; // plinth top, from the top of the image
        let h = s.h / 100;
        if (r >= SCENE_RATIO) {
          const v = SCENE_RATIO / r; // visible share of the image height (centred crop)
          top = (top - (1 - v) / 2) / v;
          h = h / v;
        } else {
          const w = r / SCENE_RATIO; // visible share of the image width (crop at the focus point)
          const fx = window.innerWidth >= 1024 ? 0.5 : 0.72;
          x = (x - (1 - w) * fx) / w;
        }
        el.style.setProperty("--lx", `${x * 100}%`);
        el.style.setProperty("--lb", `${(1 - top - h * PACK_FOOT) * 100}%`);
        el.style.setProperty("--lh", `${Math.min(h, 0.78) * 100}%`);
      });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // Slide change: scene wipes in, pack rises, text lines and dose chips follow.
  useGSAP(
    () => {
      const scope = root.current;
      if (!scope) return;
      const scenes = gsap.utils.toArray<HTMLElement>("[data-scene]", scope);
      const packs = gsap.utils.toArray<HTMLElement>("[data-pack-slot]", scope);
      const from = prev.current;
      const still = reduceMotion();
      const first = from === idx;
      scenes.forEach((el, n) => gsap.set(el, { zIndex: n === idx ? 2 : n === from ? 1 : 0, autoAlpha: n === idx || n === from ? 1 : 0 }));
      packs.forEach((el, n) => gsap.set(el, { autoAlpha: n === idx || n === from ? 1 : 0 }));
      const tl = gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: () => scenes.forEach((el, n) => n !== idx && gsap.set(el, { autoAlpha: 0 })) });
      if (still) {
        tl.fromTo(scenes[idx], { autoAlpha: first ? 1 : 0 }, { autoAlpha: 1, duration: 0.4 });
        packs.forEach((el, n) => gsap.set(el, { autoAlpha: n === idx ? 1 : 0 }));
      } else {
        if (!first) {
          tl.fromTo(scenes[idx], { clipPath: "inset(0% 0% 0% 100%)", scale: 1.08 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.1, ease: "expo.inOut" }, 0);
          tl.to(packs[from], { yPercent: -14, rotate: 6, autoAlpha: 0, duration: 0.5, ease: "power3.in" }, 0);
        } else {
          tl.fromTo(scenes[idx], { scale: 1.06 }, { scale: 1, duration: 1.6 }, 0);
        }
        tl.fromTo(packs[idx], { yPercent: 16, rotate: -5, autoAlpha: 0 }, { yPercent: 0, rotate: 0, autoAlpha: 1, duration: 1 }, first ? 0.2 : 0.4)
          .from("[data-copy] [data-l]", { yPercent: 105, autoAlpha: 0, duration: 0.8, stagger: 0.05 }, first ? 0.1 : 0.3)
          .from("[data-chip]", { scale: 0.6, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: "back.out(1.8)" }, first ? 0.7 : 0.75)
          .from("[data-chip-line]", { scaleX: 0, duration: 0.5, stagger: 0.08 }, first ? 0.75 : 0.8);
      }
      prev.current = idx;

      // Next slide 4 s after this one has settled.
      timer.current?.kill();
      timer.current = null;
      if (!still) {
        timer.current = gsap.delayedCall(SLIDE_S + (first ? 0.6 : 0.4), () => go(idx + 1));
        if (!playingRef.current || held.current) timer.current.pause();
      }
    },
    { scope: root, dependencies: [idx] },
  );

  // Pause / play button.
  useEffect(() => {
    playingRef.current = playing;
    if (!timer.current) return;
    if (playing && !held.current) timer.current.resume();
    else timer.current.pause();
  }, [playing]);

  // Pack floats gently; on desktop the packs lean a little away from the pointer.
  useGSAP(
    () => {
      if (reduceMotion()) return;
      gsap.to("[data-float]", { y: -12, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (pointer: fine) and (min-width: 1024px)", () => {
        const stage = stageRef.current;
        if (!stage) return;
        const px = gsap.quickTo("[data-parallax]", "x", { duration: 1, ease: "power3" });
        const py = gsap.quickTo("[data-parallax]", "y", { duration: 1, ease: "power3" });
        const move = (e: PointerEvent) => {
          const r = stage.getBoundingClientRect();
          px(((e.clientX - r.left) / r.width - 0.5) * -24);
          py(((e.clientY - r.top) / r.height - 0.5) * -16);
        };
        stage.addEventListener("pointermove", move);
        return () => stage.removeEventListener("pointermove", move);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Keyboard focus inside the hero and hidden tabs hold the slide; leaving resumes it.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const hold = () => {
      held.current = true;
      timer.current?.pause();
    };
    const release = () => {
      if (el.querySelector(":focus-visible")) return;
      held.current = false;
      if (playingRef.current) timer.current?.resume();
    };
    const focusIn = () => {
      if (el.querySelector(":focus-visible")) hold();
    };
    const focusOut = () => window.setTimeout(release, 0);
    const vis = () => (document.visibilityState === "visible" ? release() : hold());
    el.addEventListener("focusin", focusIn);
    el.addEventListener("focusout", focusOut);
    document.addEventListener("visibilitychange", vis);
    return () => {
      el.removeEventListener("focusin", focusIn);
      el.removeEventListener("focusout", focusOut);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  const dark = cur.tone === "dark";
  const need = NEED_BY_ID[cur.p.need];
  // On desktop a dark scene flips the copy to white; phones always read navy on the page.
  const ink = dark ? "text-charcoal lg:text-white" : "text-charcoal";
  const soft = dark ? "text-graphite lg:text-white/75" : "text-graphite";

  return (
    <section ref={root} aria-labelledby="hero-title" aria-roledescription="carousel" className="relative">
      <div className="relative lg:h-[calc(100svh-var(--header-h)-2.5rem)] lg:min-h-[38rem] lg:max-h-[58rem]">
        {/* Stage: full-bleed scenes, packs, dose callouts. */}
        <div ref={stageRef} data-stage className="relative aspect-[5/4] overflow-hidden bg-night sm:aspect-[16/10] lg:absolute lg:inset-0 lg:aspect-auto">
          {ITEMS.map((s, n) => (
            <div key={s.slug} data-scene className="absolute inset-0" style={{ opacity: n === 0 ? 1 : 0 }} aria-hidden>
              <Image src={`/media/v6/hero/${s.slug}.webp`} alt="" fill priority={n === 0} sizes="100vw" className="hero-scene object-cover" style={{ ["--focus" as string]: s.focus }} />
            </div>
          ))}
          {/* Desktop scrim behind the copy, toned to the scene. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[3] hidden lg:block"
            style={{
              background: dark
                ? "linear-gradient(90deg, rgb(2 29 66 / .84) 0%, rgb(2 29 66 / .55) 36%, transparent 60%)"
                : "linear-gradient(90deg, rgb(245 248 253 / .92) 0%, rgb(245 248 253 / .62) 36%, transparent 60%)",
              transition: "background .7s",
            }}
          />

          <div data-parallax className="absolute inset-0 z-[4]">
            {ITEMS.map((s, n) => (
              <div key={s.slug} data-pack-slot className="hero-pack absolute" style={{ opacity: n === 0 ? 1 : 0 }} aria-hidden={n !== idx}>
                <div data-float className="relative h-full">
                  <Image
                    src={packSrc(s.p, "front")}
                    alt={n === idx ? packAlt(s.p) : ""}
                    fill
                    priority={n === 0}
                    sizes="(min-width: 1024px) 30vw, 60vw"
                    data-pack={n === idx ? s.p.slug : undefined}
                    className="object-contain drop-shadow-[0_40px_40px_rgb(2_29_66/0.35)]"
                  />
                </div>
                {/* Dose callouts (desktop): the "about the product" beat. */}
                {n === idx && (
                  <ul className="hidden lg:block" aria-label={`Key actives in ${s.p.name}`}>
                    {s.chips.map((c, k) => {
                      const spot = CHIP_SPOTS[k];
                      return (
                        <li key={c.name} className="hero-chip absolute" data-side={spot.side} style={{ top: `${spot.top}%` }}>
                          <span className="hero-chip-row flex items-center">
                            <span data-chip className="rounded-2xl bg-white/92 px-3.5 py-2.5 whitespace-nowrap shadow-[var(--shadow-lift)] ring-1 ring-white/70 backdrop-blur-md">
                              <span className="tnum block font-display text-[1.125rem] leading-none font-bold text-charcoal">{c.dose}</span>
                              <span className="mt-1 block max-w-[11rem] truncate text-[0.75rem] leading-none text-graphite">{c.name}</span>
                            </span>
                            <span data-chip-line aria-hidden className="hero-chip-line h-px w-10 bg-surface" />
                            <span aria-hidden className="size-2 rounded-full bg-surface shadow" />
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <p className="absolute top-4 left-4 z-[5] rounded-full bg-white/85 px-3 py-1.5 text-[0.75rem] font-semibold text-charcoal backdrop-blur lg:hidden">{need.name}</p>

          {/* Slide dots and pause: small, on the scene (no product tabs). */}
          <div className="absolute bottom-4 left-1/2 z-[6] flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1.5 shadow-[var(--shadow-soft)] backdrop-blur-md lg:bottom-6">
            {ITEMS.map((s, n) => (
              <button
                key={s.slug}
                type="button"
                onClick={() => go(n)}
                aria-label={`Show ${s.p.name}`}
                aria-current={n === idx}
                className={`h-2 rounded-full transition-all duration-300 ${n === idx ? "w-6 bg-charcoal" : "w-2 bg-charcoal/30 hover:bg-charcoal/60"}`}
              />
            ))}
            <button type="button" onClick={() => setPlaying((v) => !v)} aria-label={playing ? "Pause slides" : "Play slides"} className="ml-1 grid size-6 place-items-center rounded-full text-charcoal hover:bg-surface">
              {playing ? (
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden fill="currentColor">
                  <rect x="1.5" y="1" width="2.4" height="8" rx="0.6" />
                  <rect x="6.1" y="1" width="2.4" height="8" rx="0.6" />
                </svg>
              ) : (
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden fill="currentColor">
                  <path d="M2.5 1.2v7.6L8.8 5z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Copy: below the scene on phones, over the scene's calm side on desktop (aligned to the page grid). */}
        <div
          data-copy
          key={cur.slug}
          className="relative z-[5] px-[var(--gutter)] pt-6 pb-10 lg:absolute lg:inset-y-0 lg:left-0 lg:flex lg:w-[calc(max(var(--gutter),calc((100vw-1280px)/2+var(--gutter)))+min(40rem,46vw))] lg:flex-col lg:justify-center lg:pt-0 lg:pr-4 lg:pb-0 lg:pl-[max(var(--gutter),calc((100vw-1280px)/2+var(--gutter)))]"
        >
          {/* Phones: the brand pill stays for screen readers only, so price and Add reach the first screen. */}
          <h1 id="hero-title" className="overflow-hidden max-lg:sr-only">
            <span
              data-l
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[0.75rem] font-semibold sm:text-[0.8125rem] ${dark ? "bg-surface text-charcoal shadow-[var(--shadow-soft)] lg:bg-white/12 lg:text-white lg:shadow-none lg:ring-1 lg:ring-white/25" : "bg-surface text-charcoal shadow-[var(--shadow-soft)]"}`}
            >
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-cobalt" />
              <span>
                Superbeing<span className="max-sm:hidden"> · </span>
                <span className="max-sm:sr-only">Targeted nutrition for everyday problems</span>
                <span aria-hidden className="sm:hidden"> · targeted nutrition</span>
              </span>
            </span>
          </h1>
          <p className="overflow-hidden lg:mt-7">
            <span data-l className={`block font-serif text-[clamp(1.375rem,1.1rem+1vw,2rem)] leading-tight ${dark ? "text-cobalt lg:text-sky-2" : "text-cobalt"}`}>
              {cur.problem}
            </span>
          </p>
          <h2 className="mt-1 overflow-hidden pb-[0.08em]">
            <span data-l className={`block font-display text-[clamp(2.4rem,1.3rem+3.6vw,4.75rem)] leading-[0.95] font-bold tracking-[-0.045em] ${ink}`}>
              {cur.p.name}
            </span>
          </h2>

          {/* v8, phones: price and Add to cart straight under the name, inside the first screen. */}
          <div className="mt-4 flex items-center gap-3 lg:hidden">
            <p className="tnum shrink-0 leading-tight text-graphite">
              <strong className="block text-[1.375rem] font-bold text-charcoal">{formatINR(cur.p.price)}</strong>
              <span className="text-[0.8125rem]">{perDayLabel(perServe(cur.p, "standard"))}</span>
            </p>
            <AddToCart product={cur.p} className="flex-1" />
          </div>
          <p className="mt-4 overflow-hidden">
            <span data-l className={`block max-w-[30rem] text-[1.0625rem] leading-relaxed ${dark ? "text-body lg:text-white/80" : "text-body"}`}>
              {cur.p.tagline}
            </span>
          </p>

          {/* Dose chips on phones and tablets (desktop shows them around the pack). */}
          <ul className="mt-5 grid grid-cols-3 gap-2 lg:hidden" aria-label={`Key actives in ${cur.p.name}`}>
            {cur.chips.map((c) => (
              <li key={c.name} className="rounded-2xl bg-surface p-3 shadow-[var(--shadow-soft)] ring-1 ring-line/60">
                <span className="tnum block font-display text-[1rem] leading-none font-bold text-charcoal">{c.dose}</span>
                <span className="mt-1 block truncate text-[0.6875rem] text-graphite">{c.name}</span>
              </li>
            ))}
          </ul>

          <p className={`mt-5 overflow-hidden text-[0.875rem] ${soft}`}>
            <span data-l className="block">
              <strong className={`font-semibold ${ink}`}>{doseCount(cur.p)} actives</strong> · every dose printed on the front · {cur.p.packCount}
            </span>
          </p>
          <Link href={`/products/${cur.p.slug}`} className="mt-5 inline-flex items-center gap-1.5 font-medium text-accent lg:hidden">
            See every dose <Icon.ChevronRight className="size-4" />
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 pb-1 max-lg:hidden">
            <p className={`tnum leading-tight ${soft}`}>
              <strong className={`block text-[1.5rem] font-bold ${ink}`}>{formatINR(cur.p.price)}</strong>
              <span className="text-[0.8125rem]">{perDayLabel(perServe(cur.p, "standard"))}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              <AddToCart product={cur.p} />
              <Link href={`/products/${cur.p.slug}`} className={`btn btn-outline ${dark ? "lg:!text-white lg:![box-shadow:inset_0_0_0_1.5px_rgb(255_255_255/.6)] lg:hover:!bg-surface lg:hover:!text-charcoal" : ""}`}>
                See every dose
              </Link>
            </div>
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {cur.p.name}, {idx + 1} of {ITEMS.length}
      </p>
    </section>
  );
}
