"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { NEED_BY_ID, PRODUCT_BY_SLUG, doseCount, type Product } from "@/data/products";
import { packAlt, packSrc } from "@/lib/media";
import { gsap, reduceMotion, useGSAP } from "@/lib/gsap";

/**
 * Label X-ray: the brand promise as something you can touch. A lens follows the pointer (or a
 * finger, or wanders on its own until you arrive) across the front of a pack and shows the back
 * label through it, every dose readable. The full formula is listed beside it as real text, so
 * the section reads the same for crawlers and screen readers.
 */

const PICKS = ["bloat-gut-reset", "night-recovery-magnesium", "hydra-move"]
  .map((s) => PRODUCT_BY_SLUG[s])
  .filter((p): p is Product => !!p && p.status === "live");

export function LabelXray() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const p = PICKS[i];
  const need = NEED_BY_ID[p.need];

  useGSAP(
    () => {
      const el = stage.current;
      if (!el) return;
      const pos = { x: 0.5, y: 0.45, r: 0 };
      const write = () => {
        el.style.setProperty("--x", `${pos.x * el.clientWidth}px`);
        el.style.setProperty("--y", `${pos.y * el.clientHeight}px`);
        el.style.setProperty("--r", `${pos.r}px`);
      };
      const size = () => Math.min(170, el.clientWidth * 0.24);
      if (reduceMotion()) {
        pos.r = size();
        write();
        return;
      }
      gsap.to(pos, { r: size(), duration: 1.2, ease: "expo.out", onUpdate: write, scrollTrigger: { trigger: el, start: "top 70%", once: true } });

      let user = false;
      let t = 0;
      const wander = () => {
        if (user) return;
        t += 0.006;
        pos.x = 0.5 + Math.sin(t * 1.3) * 0.26;
        pos.y = 0.48 + Math.sin(t * 2.1) * 0.24;
        write();
      };
      gsap.ticker.add(wander);
      const toX = gsap.quickTo(pos, "x", { duration: 0.5, ease: "power3", onUpdate: write });
      const toY = gsap.quickTo(pos, "y", { duration: 0.5, ease: "power3", onUpdate: write });
      const move = (e: PointerEvent) => {
        user = true;
        const r = el.getBoundingClientRect();
        toX((e.clientX - r.left) / r.width);
        toY((e.clientY - r.top) / r.height);
      };
      const enter = () => gsap.to(pos, { r: size() * 1.18, duration: 0.5, ease: "power3", onUpdate: write });
      const leave = () => {
        gsap.to(pos, { r: size(), duration: 0.5, ease: "power3", onUpdate: write });
        user = false;
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerdown", move);
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointerleave", leave);
      return () => {
        gsap.ticker.remove(wander);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerdown", move);
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointerleave", leave);
      };
    },
    { scope: root },
  );

  // Swap packs with a quick fade so the lens never shows a half-loaded label.
  const pick = (n: number) => {
    if (n === i) return;
    if (reduceMotion() || !stage.current) return setI(n);
    gsap.to(stage.current.querySelectorAll("[data-pack-layer]"), { autoAlpha: 0, duration: 0.2, onComplete: () => setI(n) });
  };
  useGSAP(() => {
    if (!stage.current) return;
    gsap.fromTo(stage.current.querySelectorAll("[data-pack-layer]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: "power2.out" });
  }, { scope: root, dependencies: [p.slug] });

  return (
    <section ref={root} className="grain bg-night py-20 text-snow md:py-28" aria-labelledby="xray-h">
      <div className="wrap relative z-[2] grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-haldi uppercase">Label X-ray</p>
          <h2 id="xray-h" className="font-display mt-4 text-snow text-[clamp(2.5rem,1.4rem+3.6vw,4.5rem)] leading-[0.95] font-bold tracking-[-0.04em]">
            Look straight <em className="font-serif font-normal text-haldi">through</em> the pack.
          </h2>
          <p className="mt-5 max-w-[30rem] text-[1.0625rem] leading-relaxed text-snow/75">
            Move across the front of the pack to read its back. Every active, every dose, nothing behind a blend name. Compare it with anything on your shelf.
          </p>

          <div role="tablist" aria-label="Choose a pack" className="mt-8 flex flex-wrap gap-2">
            {PICKS.map((x, n) => (
              <button
                key={x.slug}
                type="button"
                role="tab"
                aria-selected={n === i}
                onClick={() => pick(n)}
                className={`rounded-full px-4 py-2 text-[0.875rem] transition-colors ${n === i ? "bg-snow text-charcoal" : "bg-snow/10 text-snow/80 hover:bg-snow/20"}`}
              >
                {x.name.replace("™", "")}
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-snow/15 p-5">
            <p className="flex items-baseline justify-between gap-3 text-[0.8125rem] text-snow/60">
              <span>{need.name}</span>
              <span className="tnum">{doseCount(p)} actives per serve</span>
            </p>
            <dl className="no-scrollbar mt-3 max-h-56 space-y-3 overflow-y-auto pr-1" data-lenis-prevent>
              {p.formula.map((g) => (
                <div key={g.group}>
                  <dt className="text-[0.6875rem] font-semibold tracking-[0.12em] text-haldi uppercase">{g.group}</dt>
                  {g.items.map((a) => (
                    <dd key={a.name} className="mt-1 flex items-baseline justify-between gap-4 text-[0.875rem]">
                      <span className="text-snow/85">{a.name}</span>
                      <span className="tnum shrink-0 font-semibold">{a.dose}</span>
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
          </div>
          <Link href={`/products/${p.slug}`} className="btn mt-6">
            See {p.name.replace("™", "")}
          </Link>
        </div>

        <div className="lg:col-span-7">
          <div
            ref={stage}
            className="xray relative aspect-[4/5] w-full cursor-none touch-pan-y overflow-hidden rounded-[2rem] sm:aspect-square"
            style={{ background: `radial-gradient(circle at 50% 45%, color-mix(in oklab, ${need.colour} 70%, #fff) 0%, ${need.shade} 100%)` }}
            aria-label={`${p.name}: front of pack, with a lens showing the back label`}
            role="img"
          >
            <Image data-pack-layer src={packSrc(p, "front")} alt={packAlt(p)} fill sizes="(min-width:1024px) 55vw, 90vw" className="object-contain p-[8%]" />
            <div data-pack-layer className="xray-back absolute inset-0" aria-hidden>
              <div className="absolute inset-0 bg-snow" />
              <Image src={packSrc(p, "back")} alt="" fill sizes="(min-width:1024px) 55vw, 90vw" className="object-contain p-[8%] [filter:contrast(1.08)]" />
            </div>
            <div aria-hidden className="xray-ring pointer-events-none absolute">
              <span className="absolute -top-7 left-1/2 -translate-x-1/2 rounded-full bg-night px-2.5 py-1 text-[0.625rem] font-semibold tracking-[0.14em] text-haldi uppercase">X-ray</span>
            </div>
            <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-night/80 px-3 py-1.5 text-[0.75rem] text-snow/80 backdrop-blur">
              Move here to read the back
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
