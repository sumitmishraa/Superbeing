"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PRODUCTS, doseCount } from "@/data/products";
import { capsuleGroups } from "@/data/capsules";
import { CapsuleArt, Swatch } from "@/components/sb/CapsuleDiagram";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Inside the capsule (v6): the bead technology as a scroll story, drawn from each formula.
 * Desktop with motion: the section pins. Scrolling pulls the capsule apart, the powder and every
 * bead group fly out into their own clusters, then each group's card arrives with its label doses
 * counting up. Phones and tablets: no pin, the same timeline plays once on view. Reduced motion:
 * the open state, no movement. Every active and dose is real text either way.
 * Copy describes how the capsule is designed; it never promises release times (compliance gate).
 */

const PICKS = PRODUCTS.filter((p) => p.capsule && p.status === "live");

function parseDose(dose: string | null) {
  const m = dose?.match(/^([\d,]+(?:\.\d+)?)(\s*[A-Za-zµ][A-Za-zµ ]*)$/);
  if (!m) return null;
  return { value: Number(m[1].replace(/,/g, "")), unit: m[2], decimals: m[1].includes(".") ? m[1].split(".")[1].length : 0 };
}
const fmt = (v: number, dec: number) => v.toLocaleString("en-IN", { maximumFractionDigits: dec, minimumFractionDigits: dec });
const openX = (_: number, el: Element) => Number((el as HTMLElement).dataset.x);
const openY = (_: number, el: Element) => Number((el as HTMLElement).dataset.y);

export function InsideCapsule() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const p = PICKS[i];
  const groups = p ? capsuleGroups(p) : [];
  const beads = groups.length - 1;

  useGSAP(
    () => {
      if (!p) return;
      const scope = root.current!;
      const mm = gsap.matchMedia();
      const counters = () => gsap.utils.toArray<HTMLElement>("[data-count]", scope);

      /** The opening, as one timeline (scrubbed on desktop, played once elsewhere). */
      const build = (tl: gsap.core.Timeline) => {
        tl.addLabel("closed")
          .to("[data-cap]", { x: -46, y: -14, rotation: -9, svgOrigin: "212 170", duration: 1, ease: "power2.inOut" }, 0)
          .to("[data-body]", { x: 46, y: -10, rotation: 6, svgOrigin: "428 170", duration: 1, ease: "power2.inOut" }, 0)
          .to(["[data-cap]", "[data-body]"], { opacity: 0.28, duration: 0.6 }, 0.5)
          .to("[data-pt]", { attr: { cx: openX, cy: openY }, duration: 1, ease: "power3.inOut", stagger: { amount: 0.5, from: "random" } }, 0.15)
          .to("[data-cl]", { opacity: 1, duration: 0.3, stagger: 0.08 }, 1.2)
          .addLabel("open")
          .from("[data-group-card]", { autoAlpha: 0, x: 24, duration: 0.45, stagger: 0.12, ease: "power2.out" }, "open");
        counters().forEach((el, n) => {
          const target = Number(el.dataset.count);
          const dec = Number(el.dataset.dec || 0);
          const o = { v: 0 };
          tl.fromTo(o, { v: 0 }, { v: target, duration: 0.5, ease: "power2.out", onUpdate: () => (el.textContent = fmt(o.v, dec)) }, `open+=${0.05 + n * 0.04}`);
        });
        tl.addLabel("cards").from("[data-capsule-summary] > *", { autoAlpha: 0, y: 14, duration: 0.4, stagger: 0.08 }).addLabel("end");
        return tl;
      };
      const restore = () => counters().forEach((el) => (el.textContent = fmt(Number(el.dataset.count), Number(el.dataset.dec || 0))));

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        build(
          gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: pin.current,
              start: "top top",
              end: "+=200%",
              pin: true,
              scrub: 0.6,
              snap: { snapTo: "labels", duration: { min: 0.2, max: 0.6 }, ease: "power1.inOut" },
            },
          }),
        );
        return restore;
      });

      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        build(gsap.timeline({ scrollTrigger: { trigger: "[data-capsule-art]", start: "top 70%", once: true } }));
        return restore;
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-pt]", { attr: { cx: openX, cy: openY } });
        gsap.set(["[data-cap]", "[data-body]"], { opacity: 0.28 });
        gsap.set("[data-cl]", { opacity: 1 });
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [p?.slug], revertOnUpdate: true },
  );

  // Switching product changes the cards' layout; re-measure every trigger once the DOM settles.
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(t);
  }, [p?.slug]);

  if (!p) return null;
  const name = p.name.replace("™", "");

  return (
    <section
      ref={root}
      className="bg-night text-snow"
      aria-labelledby="capsule-story-h"
      style={{ ["--capsule-line" as string]: "rgb(255 255 255 / .45)", ["--capsule-label" as string]: "rgb(255 255 255 / .8)" }}
    >
      <div ref={pin} className="relative overflow-hidden lg:h-svh lg:min-h-[42rem]">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_55%_at_55%_45%,rgb(68_126_242/0.28),transparent_70%)]" />
        <div className="wrap section relative grid h-full items-center gap-10 lg:grid-cols-12 lg:gap-8 lg:py-0">
          {/* Copy and product switcher. */}
          <div className="lg:col-span-4">
            <p className="eyebrow !text-sky-2">Inside the capsule</p>
            <h2 id="capsule-story-h" className="h2 mt-3 !text-snow">
              What works best <em className="font-serif font-normal text-sky-2">apart</em>, kept apart.
            </h2>
            <p className="lead mt-4 !text-snow/70">
              Every Superbeing capsule holds a fast-dissolving powder and two or three coated bead groups, each made and tested on its own.
            </p>
            <div role="tablist" aria-label="Choose a formula" className="mt-7 flex flex-wrap gap-2">
              {PICKS.map((x, n) => (
                <button
                  key={x.slug}
                  type="button"
                  role="tab"
                  aria-selected={n === i}
                  onClick={() => setI(n)}
                  className={`rounded-full px-4 py-2 text-[0.875rem] font-medium transition-colors ${n === i ? "bg-white text-[#032859]" : "bg-white/10 text-white/80 hover:bg-white/20"}`}
                >
                  {x.name.replace("™", "")}
                </button>
              ))}
            </div>
            <p className="mt-6 max-w-[46ch] text-[0.9375rem] leading-relaxed text-white/75">{p.difference}</p>
            <div data-capsule-summary className="mt-7 hidden lg:block">
              <p className="text-[0.9375rem] text-white/70">
                <strong className="font-semibold text-white">{beads} bead groups</strong> · {doseCount(p)} actives · 2 capsules a day
              </p>
              <Link href={`/products/${p.slug}#capsule`} className="btn mt-5">
                See {name}
              </Link>
            </div>
          </div>

          {/* The capsule, pulled apart on scroll. */}
          <div data-capsule-art className="text-white lg:col-span-5">
            <CapsuleArt key={p.slug} groups={groups} seed={p.slug} story className="mx-auto w-full max-w-[36rem]" title={`${name}: a powder and ${beads} bead groups in one capsule`} />
            <p className="mt-2 text-center text-[0.75rem] text-white/50">Illustration. Real beads are about a millimetre across.</p>
          </div>

          {/* One card per group, with the label doses. */}
          <ul className="grid gap-2.5 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1" aria-label={`What is in each part of ${name}`}>
            {groups.map((g) => (
              <li key={g.key} data-group-card className="rounded-2xl bg-white/[0.07] p-3.5 ring-1 ring-white/12 backdrop-blur">
                <div className="flex items-center gap-2.5">
                  <Swatch colour={g.colour} className="size-5" />
                  <span className="min-w-0">
                    <span className="block text-[0.875rem] leading-tight font-semibold text-white">{g.name}</span>
                    <span className="block text-[0.6875rem] text-white/55">{g.roleLabel}</span>
                  </span>
                </div>
                <ul className="mt-2.5 space-y-1">
                  {g.actives.slice(0, 3).map((a) => {
                    const d = parseDose(a.dose);
                    return (
                      <li key={a.name} className="flex items-baseline justify-between gap-3 text-[0.75rem]">
                        <span className="truncate text-white/75">{a.name}</span>
                        {a.dose && (
                          <span className="tnum shrink-0 font-semibold text-white">
                            {d ? (
                              <>
                                <span data-count={d.value} data-dec={d.decimals}>
                                  {fmt(d.value, d.decimals)}
                                </span>
                                <span className="text-sky-2">{d.unit}</span>
                              </>
                            ) : (
                              a.dose
                            )}
                          </span>
                        )}
                      </li>
                    );
                  })}
                  {g.actives.length > 3 && <li className="text-[0.6875rem] text-white/50">+ {g.actives.length - 3} more</li>}
                </ul>
              </li>
            ))}
          </ul>
          <div className="lg:hidden">
            <p className="text-[0.9375rem] text-white/70">
              <strong className="font-semibold text-white">{beads} bead groups</strong> · {doseCount(p)} actives · 2 capsules a day
            </p>
            <Link href={`/products/${p.slug}#capsule`} className="btn mt-4">
              See {name}
            </Link>
          </div>
        </div>
      </div>

      {/* The whole label, as real text. */}
      <div className="wrap pb-16 lg:pb-24">
        <details className="group rounded-3xl bg-white/[0.05] ring-1 ring-white/12">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-display text-[1.0625rem] font-semibold text-white [&::-webkit-details-marker]:hidden">
            See the full label: all {doseCount(p)} actives in {name}
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <dl className="grid gap-x-10 gap-y-6 px-5 pb-6 sm:grid-cols-2">
            {p.formula.map((g) => (
              <div key={g.group}>
                <dt className="text-[0.6875rem] font-semibold tracking-[0.12em] text-sky-2 uppercase">{g.group}</dt>
                {g.items.map((a) => (
                  <dd key={a.name} className="mt-2 flex items-baseline justify-between gap-4 border-b border-white/10 pb-2 text-[0.875rem]">
                    <span className="text-white/80">{a.name}</span>
                    <span className="tnum shrink-0 font-semibold text-white">{a.dose}</span>
                  </dd>
                ))}
              </div>
            ))}
          </dl>
          <p className="px-5 pb-6 text-[0.75rem] text-white/50">The release profile is designed by our R&amp;D team and is being validated batch by batch.</p>
        </details>
      </div>
    </section>
  );
}
