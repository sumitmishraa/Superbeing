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

/**
 * Home hero (v5.1): a product spotlight, after SuperYou's bold product banners. Each slide is a
 * cinematic Higgsfield scene (no pack in it) with our real transparent pack render layered on
 * top, so the pack text is always exact. Around the pack, the lead actives with the dose printed
 * on the label. Left: who we are (the H1), the everyday problem, the product, what it does,
 * price per day and Add. Bottom: four product tabs with an autoplay progress bar.
 * Autoplay pauses on hover, focus and hidden tabs; reduced motion gets a crossfade and no autoplay.
 */

interface Slide {
  slug: string;
  problem: string;
  /** Text tone over the desktop scene. */
  tone: "light" | "dark";
  /** Pack placement on the desktop stage, in % of the stage: centre x, bottom y, height. */
  pack: { x: number; bottom: number; h: number };
  /** object-position for the scene on narrow screens, keeping the plinth in frame. */
  focus: string;
}

// Pack positions are measured from each scene's plinth (centre x, top surface).
const SLIDES: Slide[] = [
  { slug: "bloat-gut-reset", problem: "Bloated after meals?", tone: "light", pack: { x: 68, bottom: 29, h: 54 }, focus: "72% 50%" },
  { slug: "night-recovery-magnesium", problem: "Hard to switch off at night?", tone: "dark", pack: { x: 67.5, bottom: 32, h: 52 }, focus: "72% 50%" },
  { slug: "hydra-move", problem: "Drained by heat and sweat?", tone: "light", pack: { x: 70, bottom: 29, h: 54 }, focus: "72% 50%" },
  { slug: "collagen-glow-matrix", problem: "Skin feeling dry or dull?", tone: "light", pack: { x: 71.5, bottom: 36, h: 50 }, focus: "72% 50%" },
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

const SLIDE_MS = 7000;
// Callout spots around the pack (desktop): side and vertical position in % of the pack box.
const CHIP_SPOTS = [
  { side: "left", top: 18 },
  { side: "right", top: 40 },
  { side: "left", top: 66 },
] as const;

export function ProductHero() {
  const root = useRef<HTMLElement>(null);
  const [idx, setIdx] = useState(0);
  const prev = useRef(0);
  const paused = useRef(false);
  const bar = useRef<gsap.core.Tween | null>(null);
  const cur = ITEMS[idx];

  const go = (n: number) => setIdx(((n % ITEMS.length) + ITEMS.length) % ITEMS.length);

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
          tl.fromTo(scenes[idx], { clipPath: "inset(0% 0% 0% 100%)", scale: 1.08 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.2, ease: "expo.inOut" }, 0);
          tl.to(packs[from], { yPercent: -14, rotate: 6, autoAlpha: 0, duration: 0.6, ease: "power3.in" }, 0);
        } else {
          tl.fromTo(scenes[idx], { scale: 1.06 }, { scale: 1, duration: 1.6 }, 0);
        }
        tl.fromTo(packs[idx], { yPercent: 16, rotate: -5, autoAlpha: 0 }, { yPercent: 0, rotate: 0, autoAlpha: 1, duration: 1.1 }, first ? 0.2 : 0.45)
          .from("[data-copy] [data-l]", { yPercent: 105, autoAlpha: 0, duration: 0.9, stagger: 0.06 }, first ? 0.1 : 0.35)
          .from("[data-chip]", { scale: 0.6, autoAlpha: 0, duration: 0.7, stagger: 0.09, ease: "back.out(1.8)" }, first ? 0.7 : 0.85)
          .from("[data-chip-line]", { scaleX: 0, duration: 0.6, stagger: 0.09 }, first ? 0.75 : 0.9);
      }
      prev.current = idx;

      // Autoplay progress on the active tab.
      bar.current?.kill();
      const fill = scope.querySelector<HTMLElement>(`[data-bar="${idx}"]`);
      scope.querySelectorAll<HTMLElement>("[data-bar]").forEach((el) => el !== fill && gsap.set(el, { scaleX: 0 }));
      if (fill) {
        if (still) gsap.set(fill, { scaleX: 1 });
        else {
          bar.current = gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: SLIDE_MS / 1000, ease: "none", onComplete: () => go(idx + 1) });
          if (paused.current) bar.current.pause();
        }
      }
    },
    { scope: root, dependencies: [idx] },
  );

  // Pack floats gently; on desktop the packs lean a little away from the pointer.
  useGSAP(
    () => {
      if (reduceMotion()) return;
      gsap.to("[data-float]", { y: -12, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (pointer: fine) and (min-width: 1024px)", () => {
        const stage = root.current?.querySelector<HTMLElement>("[data-stage]");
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

  // Pause autoplay while the pointer or focus is inside, or the tab is hidden.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const pause = () => {
      paused.current = true;
      bar.current?.pause();
    };
    const resume = () => {
      if (el.matches(":hover") || el.contains(document.activeElement)) return;
      paused.current = false;
      bar.current?.resume();
    };
    const blur = () => window.setTimeout(resume, 0);
    const vis = () => (document.visibilityState === "visible" ? resume() : pause());
    el.addEventListener("pointerenter", pause);
    el.addEventListener("pointerleave", resume);
    el.addEventListener("focusin", pause);
    el.addEventListener("focusout", blur);
    document.addEventListener("visibilitychange", vis);
    return () => {
      el.removeEventListener("pointerenter", pause);
      el.removeEventListener("pointerleave", resume);
      el.removeEventListener("focusin", pause);
      el.removeEventListener("focusout", blur);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  const onTabKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const n = (((idx + (e.key === "ArrowRight" ? 1 : -1)) % ITEMS.length) + ITEMS.length) % ITEMS.length;
    go(n);
    root.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[n]?.focus();
  };

  const dark = cur.tone === "dark";
  const need = NEED_BY_ID[cur.p.need];
  // On desktop a dark scene flips the copy to white; phones always read navy on the page.
  const ink = dark ? "text-charcoal lg:text-white" : "text-charcoal";
  const soft = dark ? "text-graphite lg:text-white/75" : "text-graphite";

  return (
    <section ref={root} aria-labelledby="hero-title" aria-roledescription="carousel" className="wrap-wide pt-3 pb-8 sm:pt-5 lg:pb-10">
      <div className="relative lg:h-[min(82svh,48rem)] lg:min-h-[36rem] lg:overflow-hidden lg:rounded-[2.25rem]">
        {/* Stage: scenes, packs, dose callouts. */}
        <div data-stage className="relative aspect-square overflow-hidden rounded-[1.75rem] bg-night sm:aspect-[16/11] lg:absolute lg:inset-0 lg:aspect-auto lg:rounded-none">
          {ITEMS.map((s, n) => (
            <div key={s.slug} data-scene className="absolute inset-0" style={{ opacity: n === 0 ? 1 : 0 }} aria-hidden>
              <Image src={`/media/v5/hero/${s.slug}.webp`} alt="" fill priority={n === 0} sizes="(min-width: 1440px) 1440px, 100vw" className="hero-scene object-cover" style={{ ["--focus" as string]: s.focus }} />
            </div>
          ))}
          {/* Desktop scrim behind the copy, toned to the scene. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[3] hidden lg:block"
            style={{
              background: dark
                ? "linear-gradient(90deg, rgb(2 29 66 / .82) 0%, rgb(2 29 66 / .55) 34%, transparent 58%)"
                : "linear-gradient(90deg, rgb(245 248 253 / .92) 0%, rgb(245 248 253 / .62) 34%, transparent 58%)",
              transition: "background .7s",
            }}
          />

          <div data-parallax className="absolute inset-0 z-[4]">
            {ITEMS.map((s, n) => (
              <div
                key={s.slug}
                data-pack-slot
                className="hero-pack absolute"
                style={{
                  ["--px" as string]: `${s.pack.x}%`,
                  ["--mx" as string]: `${((s.pack.x / 100 - 0.4375 * 0.72) / 0.5625) * 100}%`,
                  ["--sx" as string]: `${((s.pack.x / 100 - 0.182 * 0.72) / 0.818) * 100}%`,
                  ["--pb" as string]: `${s.pack.bottom}%`,
                  ["--ph" as string]: `${s.pack.h}%`,
                  opacity: n === 0 ? 1 : 0,
                }}
                aria-hidden={n !== idx}
              >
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
                            <span data-chip-line aria-hidden className="hero-chip-line h-px w-10 bg-white" />
                            <span aria-hidden className="size-2 rounded-full bg-white shadow" />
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
        </div>

        {/* Copy: below the stage on phones, over the scene's calm side on desktop. */}
        <div data-copy key={cur.slug} className="relative z-[5] pt-6 lg:absolute lg:inset-y-0 lg:left-0 lg:flex lg:w-[46%] lg:flex-col lg:justify-center lg:pt-0 lg:pr-4 lg:pl-[clamp(2rem,4vw,4rem)]">
          <h1 id="hero-title" className="overflow-hidden">
            <span
              data-l
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[0.75rem] font-semibold sm:text-[0.8125rem] ${dark ? "bg-white text-charcoal shadow-[var(--shadow-soft)] lg:bg-white/12 lg:text-white lg:shadow-none lg:ring-1 lg:ring-white/25" : "bg-white text-charcoal shadow-[var(--shadow-soft)]"}`}
            >
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-cobalt" />
              <span>
                Superbeing<span className="max-sm:hidden"> · </span>
                <span className="max-sm:sr-only">Targeted nutrition for everyday problems</span>
                <span aria-hidden className="sm:hidden"> · targeted nutrition</span>
              </span>
            </span>
          </h1>
          <p className="mt-5 overflow-hidden lg:mt-7">
            <span data-l className={`block font-serif text-[clamp(1.375rem,1.1rem+1vw,2rem)] leading-tight ${dark ? "text-cobalt lg:text-sky-2" : "text-cobalt"}`}>
              {cur.problem}
            </span>
          </p>
          <h2 className="mt-1 overflow-hidden pb-[0.08em]">
            <span data-l className={`block font-display text-[clamp(2.4rem,1.3rem+3.6vw,4.5rem)] leading-[0.95] font-bold tracking-[-0.045em] ${ink}`}>
              {cur.p.name}
            </span>
          </h2>
          <p className="mt-4 overflow-hidden">
            <span data-l className={`block max-w-[30rem] text-[1.0625rem] leading-relaxed ${dark ? "text-body lg:text-white/80" : "text-body"}`}>
              {cur.p.tagline}
            </span>
          </p>

          {/* Dose chips on phones and tablets (desktop shows them around the pack). */}
          <ul className="mt-5 grid grid-cols-3 gap-2 lg:hidden" aria-label={`Key actives in ${cur.p.name}`}>
            {cur.chips.map((c) => (
              <li key={c.name} className="rounded-2xl bg-white p-3 shadow-[var(--shadow-soft)] ring-1 ring-line/60">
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
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 pb-1">
            <p className={`tnum leading-tight ${soft}`}>
              <strong className={`block text-[1.5rem] font-bold ${ink}`}>{formatINR(cur.p.price)}</strong>
              <span className="text-[0.8125rem]">{perDayLabel(perServe(cur.p, "standard"))}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              <AddToCart product={cur.p} />
              <Link href={`/products/${cur.p.slug}`} className={`btn btn-outline ${dark ? "lg:!text-white lg:![box-shadow:inset_0_0_0_1.5px_rgb(255_255_255/.6)] lg:hover:!bg-white lg:hover:!text-charcoal" : ""}`}>
                See every dose
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Product tabs with autoplay progress. */}
      <div role="tablist" aria-label="Featured formulas" onKeyDown={onTabKey} className="no-scrollbar -mx-[var(--gutter)] mt-4 flex snap-x gap-2 overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] lg:mx-0 lg:grid lg:grid-cols-4 lg:px-0">
        {ITEMS.map((s, n) => (
          <button
            key={s.slug}
            type="button"
            role="tab"
            aria-selected={n === idx}
            tabIndex={n === idx ? 0 : -1}
            onClick={() => go(n)}
            className={`relative flex min-w-[15rem] shrink-0 snap-start items-center gap-3 overflow-hidden rounded-2xl p-2.5 pr-4 text-left transition-colors lg:min-w-0 ${n === idx ? "bg-white shadow-[var(--shadow-soft)] ring-1 ring-line" : "bg-off/70 hover:bg-white"}`}
          >
            <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-white">
              <Image src={packSrc(s.p)} alt="" fill sizes="48px" className="object-contain p-1" />
            </span>
            <span className="min-w-0">
              <span className="block text-[0.6875rem] font-semibold tracking-[0.1em] text-accent uppercase">{NEED_BY_ID[s.p.need].short}</span>
              <span className="block truncate text-[0.875rem] font-semibold text-charcoal">{s.p.name}</span>
            </span>
            <span aria-hidden className="absolute inset-x-3 bottom-1 h-0.5 overflow-hidden rounded-full bg-line/70">
              <span data-bar={n} className="block h-full origin-left scale-x-0 rounded-full bg-cobalt" />
            </span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {cur.p.name}, {idx + 1} of {ITEMS.length}
      </p>
    </section>
  );
}
