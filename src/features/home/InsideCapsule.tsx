"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PRODUCTS, doseCount } from "@/data/products";
import { capsuleGroups } from "@/data/capsules";
import { CapsuleArt, Swatch } from "@/components/sb/CapsuleDiagram";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { RELEASE_CLAIMS_VALIDATED } from "@/lib/compliance";

/**
 * Inside the capsule (v6): the bead technology as a scroll story, drawn from each formula.
 * Desktop with motion: the section pins. Scrolling pulls the capsule apart, the powder and every
 * bead group fly out into their own clusters, then each group's card arrives with its label doses
 * counting up. Phones and tablets: no pin, the opening follows the scroll as the capsule comes into
 * view. Clicking a formula plays its opening by itself (zoom in, open, cards land) so the cards are
 * always readable, then the scroll takes over again. Reduced motion: the open state, no movement.
 * Every active and dose is real text either way.
 * Copy describes how the capsule is designed; it never promises release times (compliance gate).
 */

const PICKS = PRODUCTS.filter((p) => p.capsule && p.status === "live");

/**
 * Headline and intro per formula: the problem the bead layout answers for that need. Product claims
 * stay verbatim on the product page; this copy only describes how each capsule is built.
 */
type Copy = { pre: string; em: string; post: string; lead: string };
const COPY: Record<string, Copy> = {
  "super-men-cleartone": {
    pre: "Antioxidants, built in ",
    em: "layers",
    post: ".",
    lead: "Most antioxidant capsules are one mixed powder. ClearTone™ gives its most reactive actives coated beads of their own, apart from everything else in the fill.",
  },
  massbuild: {
    pre: "Taken at night. Built for ",
    em: "recovery",
    post: ".",
    lead: "Two capsules after your evening meal, before sleep. MassBuild™ splits its magnesium across two coated beads instead of packing it all into the powder.",
  },
  "stresscalm-nutrition": {
    pre: "For days that start ",
    em: "wired",
    post: ".",
    lead: "One capsule at breakfast, one at dinner. StressCalm™ pairs a fast-dissolving calm blend with two coated beads, one of them holding back extra L-theanine.",
  },
  "indian-vegetarian-complete": {
    pre: "Iron and zinc, in ",
    em: "separate",
    post: " beads.",
    lead: "Iron and zinc compete when they meet. Indian Vegetarian Complete™ gives each its own coated bead, and keeps the iron out of the DHA powder too.",
  },
  "hair-root": {
    pre: "Hair nutrients that don't ",
    em: "collide",
    post: ".",
    lead: "Iron competes with zinc and can oxidise oils. Hair Root 2.0™ keeps iron and copper in a shielded bead, with zinc and biotin in beads of their own.",
  },
};
const FALLBACK: Copy = {
  pre: "One capsule. Every part has a ",
  em: "job",
  post: ".",
  lead: "Most capsules are one mixed powder. Ours adds coated bead groups that keep rivals like iron and zinc apart and shield fragile actives.",
};

/**
 * Now / Next / Later order for each group's card. Order words only while release claims are gated;
 * the design windows from the CM spec are added once RELEASE_CLAIMS_VALIDATED is flipped.
 */
const STAGE: Record<string, { tag: string; window: string }> = {
  "Dissolves first": { tag: "Now", window: "0–30 min" },
  "Protected bead": { tag: "Shielded", window: "2–6 h" },
  "Steady-release bead": { tag: "Next", window: "2–6 h" },
  "Second-wave bead": { tag: "Later", window: "from about 3 h" },
  "Extended bead": { tag: "Last", window: "4–10 h" },
};
function stageLabel(role: string) {
  const s = STAGE[role];
  if (!s) return role;
  return `${s.tag} · ${role}${RELEASE_CLAIMS_VALIDATED ? ` · ${s.window}` : ""}`;
}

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
  const [run, setRun] = useState(0);
  const p = PICKS[i];
  const groups = p ? capsuleGroups(p) : [];
  const beads = groups.length - 1;
  /** A formula was clicked (phones and tablets): the next switch plays its opening by itself. */
  const played = useRef(false);
  /** The opening for the current formula, driven by the pin's scroll (desktop). */
  const story = useRef<gsap.core.Timeline | null>(null);
  const pinTrigger = useRef<ScrollTrigger | null>(null);
  /**
   * Pin progress at the last formula click, or null. After a click the capsule opens fully on its own;
   * scrolling down keeps it open, scrolling back up closes it again in step with the scroll. Leaving
   * the section upwards clears it, so the next pass opens on scroll from closed again.
   */
  const anchor = useRef<number | null>(null);
  const target = (v: number) => {
    const a = anchor.current;
    if (a === null) return v;
    return a > 0.02 ? Math.min(1, v / a) : 1;
  };

  // The pin is made once, apart from the formula, so switching never rebuilds it or jumps the page.
  // Its scroll drives whichever formula's opening is current, for every formula.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        pinTrigger.current = ScrollTrigger.create({
          trigger: pin.current,
          start: "top top",
          end: "+=200%",
          pin: true,
          onUpdate: (self) => {
            const tl = story.current;
            if (tl) gsap.to(tl, { progress: target(self.progress), duration: 0.6, ease: "power3.out", overwrite: true });
          },
          onLeaveBack: () => {
            anchor.current = null;
          },
          snap: {
            snapTo: (v: number) => {
              const tl = story.current;
              if (!tl || anchor.current !== null) return v;
              return gsap.utils.snap(
                Object.values(tl.labels).map((t) => t / tl.duration()),
                v,
              );
            },
            duration: { min: 0.2, max: 0.6 },
            ease: "power1.inOut",
          },
        });
        return () => {
          pinTrigger.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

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

      /** On a formula click: the new copy rises in and the capsule zooms in before it opens. */
      const intro = () => {
        gsap.from("[data-copy]", { autoAlpha: 0, y: 14, duration: 0.4, stagger: 0.06, ease: "power2.out" });
        gsap.from("[data-capsule-art] > svg", { scale: 0.8, autoAlpha: 0, transformOrigin: "50% 50%", duration: 0.55, ease: "back.out(1.6)" });
      };

      // Desktop: the pin's scroll drives the opening, for every formula. After a click the opening
      // plays to fully open by itself (about 1.8 s), then the scroll takes over again.
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const tl = build(gsap.timeline({ paused: true, defaults: { ease: "none" } }));
        story.current = tl;
        const now = target(pinTrigger.current?.progress ?? 0);
        if (anchor.current !== null) {
          intro();
          gsap.to(tl, { progress: now, duration: 1.8, delay: 0.25, ease: "power2.inOut" });
        } else tl.progress(now);
        return () => {
          gsap.killTweensOf(tl);
          story.current = null;
          restore();
        };
      });

      // Phones and tablets: no pin. Before any click the opening follows the scroll as the capsule
      // comes into view and is fully open by the time it reaches the middle of the screen. After a
      // click it plays by itself and stays open.
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        if (played.current) {
          intro();
          build(gsap.timeline({ delay: 0.35 })).timeScale(1.35);
        } else {
          build(gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: "[data-capsule-art]", start: "top 85%", end: "center 45%", scrub: 0.6 } }));
        }
        return restore;
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-pt]", { attr: { cx: openX, cy: openY } });
        gsap.set(["[data-cap]", "[data-body]"], { opacity: 0.28 });
        gsap.set("[data-cl]", { opacity: 1 });
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [p?.slug, run], revertOnUpdate: true },
  );

  // Switching product changes the cards' layout; re-measure every trigger once the DOM settles.
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(t);
  }, [p?.slug]);

  if (!p) return null;
  const name = p.name.replace("™", "");
  const copy = COPY[p.slug] ?? FALLBACK;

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
            <h2 id="capsule-story-h" data-copy className="h2 mt-3 !text-snow">
              {copy.pre}
              <em className="font-serif font-normal text-sky-2">{copy.em}</em>
              {copy.post}
            </h2>
            <p data-copy className="lead mt-4 !text-snow/70">
              {copy.lead}
            </p>
            <div role="tablist" aria-label="Choose a formula" className="mt-7 flex flex-wrap gap-2">
              {PICKS.map((x, n) => (
                <button
                  key={x.slug}
                  type="button"
                  role="tab"
                  aria-selected={n === i}
                  onClick={() => {
                    played.current = true;
                    anchor.current = pinTrigger.current?.progress ?? 0;
                    // The open formula clicked again replays its opening rather than doing nothing.
                    if (n === i) setRun((r) => r + 1);
                    else setI(n);
                  }}
                  className={`rounded-full px-4 py-2 text-[0.875rem] font-medium transition-colors ${n === i ? "bg-white text-[#032859]" : "bg-white/10 text-white/80 hover:bg-white/20"}`}
                >
                  {x.name.replace("™", "")}
                </button>
              ))}
            </div>
            <p data-copy className="mt-6 max-w-[46ch] text-[0.9375rem] leading-relaxed text-white/75">
              {p.difference}
            </p>
            <div data-capsule-summary className="mt-7 hidden lg:block">
              <p className="text-[0.9375rem] text-white/70">
                <strong className="font-semibold text-white">1 powder + {beads} bead groups</strong> · {doseCount(p)} actives · 2 capsules a day
              </p>
              <Link href={`/products/${p.slug}#capsule`} className="btn mt-5">
                Explore {name}
              </Link>
            </div>
          </div>

          {/* The capsule, pulled apart on scroll. */}
          <div data-capsule-art className="text-white lg:col-span-5">
            <CapsuleArt key={p.slug} groups={groups} seed={p.slug} story className="mx-auto w-full max-w-[36rem]" title={`${name}: a powder and ${beads} bead groups in one capsule`} />
            <p className="mt-2 text-center text-[0.75rem] text-white/50">Illustration, not to scale. Each real bead is about a millimetre across.</p>
          </div>

          {/* One card per group, with the label doses. */}
          <ul className="grid gap-2.5 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1" aria-label={`What is in each part of ${name}`}>
            {groups.map((g) => (
              <li key={g.key} data-group-card className="rounded-2xl bg-white/[0.07] p-3.5 ring-1 ring-white/12 backdrop-blur">
                <div className="flex items-center gap-2.5">
                  <Swatch colour={g.colour} className="size-5" />
                  <span className="min-w-0">
                    <span className="block text-[0.875rem] leading-tight font-semibold text-white">{g.name}</span>
                    <span className="block text-[0.6875rem] text-white/55">{stageLabel(g.roleLabel)}</span>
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
              <strong className="font-semibold text-white">1 powder + {beads} bead groups</strong> · {doseCount(p)} actives · 2 capsules a day
            </p>
            <Link href={`/products/${p.slug}#capsule`} className="btn mt-4">
              Explore {name}
            </Link>
          </div>
        </div>
      </div>

      {/* The whole label, as real text. */}
      <div className="wrap pb-16 lg:pb-24">
        <details className="group rounded-3xl bg-white/[0.05] ring-1 ring-white/12">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-display text-[1.0625rem] font-semibold text-white [&::-webkit-details-marker]:hidden">
            Full label: all {doseCount(p)} actives and doses in {name}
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
          <p className="px-5 pb-6 text-[0.75rem] text-white/50">
            {RELEASE_CLAIMS_VALIDATED
              ? "Release windows are design targets, confirmed by dissolution testing across three consecutive batches."
              : "Each bead group is made and tested on its own. Release figures will be published once three consecutive batches pass dissolution testing."}
          </p>
        </details>
      </div>
    </section>
  );
}
