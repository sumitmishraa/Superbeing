"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { NEED_BY_ID, PRODUCT_BY_SLUG, type Product } from "@/data/products";
import { packAlt, packSrc } from "@/lib/media";
import { perDayLabel, perServe } from "@/lib/pricing";
import { gsap, reduceMotion, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";

/**
 * "Pick your need": one full-screen colour world per need, stacked in a pinned viewport. Scrolling
 * wipes the next world up over the last (clip-path inset, after Floema) while its giant name and
 * pack settle in (after Dialed's flavour worlds). Phones and reduced motion get the same worlds
 * as a plain vertical stack: no pin, nothing hidden.
 */

const SLUGS = ["daily-fibre-gap", "hydra-move", "night-recovery-magnesium", "stresscalm-nutrition", "women-monthly-nutrition", "hair-root"];
const WORLDS = SLUGS.map((s) => PRODUCT_BY_SLUG[s]).filter((p): p is Product => !!p && p.status === "live");

export function NeedWorlds() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reduceMotion()) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const scenes = gsap.utils.toArray<HTMLElement>("[data-world]");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: "[data-stage]", start: "top top", end: () => `+=${(scenes.length - 1) * innerHeight}`, pin: true, scrub: 0.5, invalidateOnRefresh: true },
        });
        scenes.forEach((scene, i) => {
          if (i === 0) return;
          const at = i - 1;
          tl.fromTo(scene, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, at)
            .from(scene.querySelector("[data-word]"), { yPercent: 40, duration: 1 }, at)
            .from(scene.querySelector("[data-world-pack]"), { yPercent: 30, rotate: -8, duration: 1 }, at)
            .to(scenes[i - 1].querySelector("[data-world-pack]"), { yPercent: -20, scale: 0.9, duration: 1 }, at);
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="worlds-title" className="bg-night">
      <div className="wrap-wide flex items-end justify-between gap-6 pt-16 pb-8 text-snow md:pt-24">
        <h2 id="worlds-title" className="h-hero !text-snow">
          Pick
          <br />
          your need
        </h2>
        <p className="max-w-[22rem] pb-2 text-[0.9375rem] text-snow/75">
          One formula for each need, never a do-everything multi. Scroll through, or{" "}
          <Link href="/find" className="font-semibold text-snow underline underline-offset-4">
            let three questions choose
          </Link>
          .
        </p>
      </div>
      <div data-stage className="relative md:h-svh md:overflow-hidden">
        {WORLDS.map((p, i) => (
          <World key={p.slug} product={p} index={i} total={WORLDS.length} />
        ))}
      </div>
    </section>
  );
}

function World({ product: p, index, total }: { product: Product; index: number; total: number }) {
  const need = NEED_BY_ID[p.need];
  const add = useStore((s) => s.addToCart);
  return (
    <article
      data-world
      className="grain relative flex min-h-svh flex-col overflow-hidden md:absolute md:inset-0"
      style={{ background: need.colour, color: need.ink, zIndex: index + 1 }}
      aria-label={`${need.name}: ${p.name}`}
    >
      <p data-word aria-hidden className="h-mega pointer-events-none absolute inset-x-0 top-[8%] text-center whitespace-nowrap opacity-[0.16] select-none">
        {need.short}
      </p>
      <div className="wrap-wide relative z-10 grid flex-1 items-center gap-8 py-14 md:grid-cols-[1fr_1.1fr_1fr]">
        <div className="order-2 md:order-1">
          <p className="eyebrow" style={{ color: "inherit", opacity: 0.75 }}>
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} · {need.name}
          </p>
          <h3 className="font-display mt-3 text-[clamp(2.25rem,1.4rem+2.6vw,3.75rem)] leading-[0.95] font-bold tracking-[-0.035em] text-[inherit]">{p.name}</h3>
          <p className="font-serif mt-4 max-w-[26rem] text-[1.25rem] leading-snug">{need.question}</p>
        </div>
        <div className="relative order-1 mx-auto aspect-[4/5] w-[min(70vw,24rem)] md:order-2 md:w-full md:max-w-[30rem]" data-world-pack>
          <Image src={packSrc(p, "front")} alt={packAlt(p)} fill sizes="(min-width:768px) 32vw, 70vw" className="object-contain drop-shadow-[0_40px_40px_rgba(0,0,0,.25)]" data-pack={p.slug} />
        </div>
        <div className="order-3 md:justify-self-end">
          <ul className="space-y-2 text-[0.9375rem]">
            {p.claims.slice(0, 3).map((c) => (
              <li key={c} className="flex gap-2">
                <span aria-hidden>✓</span>
                {c}
              </li>
            ))}
          </ul>
          <p className="tnum mt-5 text-[0.9375rem]">
            <strong className="text-[1.5rem]">₹{p.price.toLocaleString("en-IN")}</strong> · {p.packCount} · {perDayLabel(perServe(p, "standard"))}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn btn-dark" onClick={() => add(p.slug, { option: "standard", open: true })}>
              Add to cart
            </button>
            <Link href={`/products/${p.slug}`} className="btn btn-outline" style={{ color: "inherit", boxShadow: "inset 0 0 0 1.5px currentColor" }}>
              See every dose
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
