"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { NEED_BY_ID, PRODUCT_BY_SLUG, doseCount, type Product } from "@/data/products";
import { TURN_FRAMES, ingredientImage, packAlt, packSrc, turnSrc } from "@/lib/media";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Label X-ray (v5.1): the brand promise as a scroll story.
 * Desktop with motion: the section pins; scrolling turns the pack round (the pack-studio
 * turntable frames, front → back), then the first six actives arrive one by one, each with a
 * line drawn from the pack and its printed dose counting up, then a summary line.
 * Phones, tablets and reduced motion: no pin. The pack shows its back, the dose cards stack in a
 * grid and count up once as they enter. The full label sits below as real text either way.
 */

const PICKS = ["bloat-gut-reset", "night-recovery-magnesium", "hydra-move"]
  .map((s) => PRODUCT_BY_SLUG[s])
  .filter((p): p is Product => !!p && p.status === "live");

const BACK_FRAME = Math.round(TURN_FRAMES / 2);

/** Split "6,000mg" into a countable number and its unit. Ranges and "~" doses stay static. */
function parseDose(dose: string) {
  const m = dose.match(/^([\d,]+(?:\.\d+)?)(\s*[A-Za-zµ][A-Za-zµ ]*)$/);
  if (!m) return null;
  return { value: Number(m[1].replace(/,/g, "")), unit: m[2], decimals: m[1].includes(".") ? m[1].split(".")[1].length : 0 };
}

function actives(p: Product) {
  return p.formula
    .flatMap((g) => g.items.map((a) => ({ ...a, group: g.group })))
    .filter((a) => a.dose && a.dose !== "Not disclosed")
    .slice(0, 6);
}

const fmt = (v: number, dec: number) => v.toLocaleString("en-IN", { maximumFractionDigits: dec, minimumFractionDigits: dec });

export function LabelXray() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const frames = useRef(new Map<string, HTMLImageElement[]>());
  const [i, setI] = useState(0);
  const p = PICKS[i];
  const need = NEED_BY_ID[p.need];
  const list = actives(p);

  useGSAP(
    () => {
      const scope = root.current!;
      // Front-to-back turntable frames for this pack (loaded once, kept across switches).
      if (!frames.current.has(p.slug)) {
        frames.current.set(
          p.slug,
          [...Array(BACK_FRAME + 1).keys()].map((n) => {
            const img = new window.Image();
            img.decoding = "async";
            img.src = turnSrc(p, n);
            return img;
          }),
        );
      }
      const imgs = frames.current.get(p.slug)!;
      const mm = gsap.matchMedia();

      // Desktop, motion allowed: pinned scroll story.
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const c = canvas.current!;
        const ctx = c.getContext("2d")!;
        let drawn = -1;
        const size = () => {
          const r = c.getBoundingClientRect();
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          c.width = Math.round(r.width * dpr);
          c.height = Math.round(r.height * dpr);
          drawn = -1;
        };
        const draw = (f: number) => {
          const img = imgs[f];
          if (!img || !img.complete || !img.naturalWidth || f === drawn) return;
          const s = Math.min(c.width / img.naturalWidth, c.height / img.naturalHeight);
          const w = img.naturalWidth * s;
          const h = img.naturalHeight * s;
          ctx.clearRect(0, 0, c.width, c.height);
          ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
          drawn = f;
        };
        const turn = { f: 0 };
        size();
        if (imgs[0].complete) draw(0);
        else imgs[0].addEventListener("load", () => draw(Math.round(turn.f)), { once: true });

        // Lines: from the pack's right side to each card's left edge, measured from layout.
        const lay = () => {
          const s = svg.current;
          if (!s) return;
          const box = s.getBoundingClientRect();
          s.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
          const pack = c.getBoundingClientRect();
          const x0 = pack.left + pack.width * 0.74 - box.left;
          const y0 = pack.top + pack.height * 0.5 - box.top;
          scope.querySelectorAll<HTMLElement>("[data-dose-card]").forEach((card, n) => {
            const r = card.getBoundingClientRect();
            const x1 = r.left - box.left - 6;
            const y1 = r.top + r.height / 2 - box.top;
            const ys = y0 + (n - 2.5) * 12;
            const mid = x0 + (x1 - x0) * 0.55;
            svg.current?.querySelector(`[data-line="${n}"]`)?.setAttribute("d", `M${x0},${ys} C${mid},${ys} ${mid},${y1} ${x1},${y1}`);
          });
        };

        const counters = gsap.utils.toArray<HTMLElement>("[data-count]", scope);
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: pin.current,
            start: "top top",
            end: "+=220%",
            pin: true,
            scrub: 0.6,
            snap: { snapTo: "labels", duration: { min: 0.2, max: 0.6 }, ease: "power1.inOut" },
            onRefresh: () => {
              size();
              lay();
              draw(Math.round(turn.f));
            },
          },
        });
        tl.addLabel("front")
          .to(turn, { f: BACK_FRAME, duration: 1, onUpdate: () => draw(Math.round(turn.f)) })
          .to("[data-xray-hint]", { autoAlpha: 0, duration: 0.3 }, 0)
          .addLabel("back")
          .fromTo("[data-line]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, stagger: 0.12 }, "back")
          .from("[data-dose-card]", { autoAlpha: 0, x: -24, duration: 0.4, stagger: 0.12, ease: "power2.out" }, "back+=0.1");
        counters.forEach((el, n) => {
          const target = Number(el.dataset.count);
          const dec = Number(el.dataset.dec || 0);
          const o = { v: 0 };
          tl.fromTo(o, { v: 0 }, { v: target, duration: 0.5, ease: "power2.out", onUpdate: () => (el.textContent = fmt(o.v, dec)) }, `back+=${0.1 + n * 0.12}`);
        });
        tl.addLabel("doses").from("[data-xray-summary] > *", { autoAlpha: 0, y: 16, duration: 0.4, stagger: 0.08, ease: "power2.out" }).addLabel("end");
        lay();
        return () => counters.forEach((el) => (el.textContent = fmt(Number(el.dataset.count), Number(el.dataset.dec || 0))));
      });

      // Phones and tablets with motion: no pin; the pack flips to its back and doses count up once.
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-flip]", { rotateY: -160, autoAlpha: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: "[data-flip]", start: "top 80%", once: true } });
        gsap.from("[data-dose-card]", { autoAlpha: 0, y: 18, duration: 0.7, stagger: 0.07, ease: "expo.out", scrollTrigger: { trigger: "[data-dose-grid]", start: "top 85%", once: true } });
        gsap.utils.toArray<HTMLElement>("[data-count]", scope).forEach((el) => {
          const target = Number(el.dataset.count);
          const dec = Number(el.dataset.dec || 0);
          const o = { v: 0 };
          el.textContent = fmt(0, dec);
          gsap.to(o, { v: target, duration: 1.2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", once: true }, onUpdate: () => (el.textContent = fmt(o.v, dec)) });
        });
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [p.slug], revertOnUpdate: true },
  );

  // Switching pack changes the cards' layout; re-measure every trigger once the DOM settles.
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(t);
  }, [p.slug]);

  return (
    <section ref={root} className="bg-night text-snow" aria-labelledby="xray-h">
      <div ref={pin} className="relative overflow-hidden lg:h-svh lg:min-h-[40rem]">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_55%_at_50%_55%,rgb(68_126_242/0.3),transparent_70%)]" />
        <div className="wrap section relative grid h-full items-center gap-10 lg:grid-cols-12 lg:gap-8 lg:py-0">
          {/* Copy and pack switcher. */}
          <div className="lg:col-span-4">
            <p className="eyebrow !text-sky-2">Label X-ray</p>
            <h2 id="xray-h" className="h2 mt-3 !text-snow">
              Look straight <em className="font-serif font-normal text-sky-2">through</em> the pack.
            </h2>
            <p className="lead mt-4 !text-snow/70">Every active and its exact dose, nothing hidden behind a blend name. Compare it with anything on your shelf.</p>
            <div role="tablist" aria-label="Choose a pack" className="mt-7 flex flex-wrap gap-2">
              {PICKS.map((x, n) => (
                <button
                  key={x.slug}
                  type="button"
                  role="tab"
                  aria-selected={n === i}
                  onClick={() => setI(n)}
                  className={`rounded-full px-4 py-2 text-[0.875rem] font-medium transition-colors ${n === i ? "bg-white text-charcoal" : "bg-white/10 text-white/80 hover:bg-white/20"}`}
                >
                  {x.name.replace("™", "")}
                </button>
              ))}
            </div>
            <div data-xray-summary className="mt-8 hidden lg:block">
              <p className="text-[0.9375rem] text-white/70">
                <strong className="font-semibold text-white">{doseCount(p)} actives</strong> · 0 proprietary blends · every dose printed on the front
              </p>
              <Link href={`/products/${p.slug}`} className="btn mt-5">
                See {p.name.replace("™", "")}
              </Link>
            </div>
          </div>

          {/* The pack: canvas turntable on desktop, a flip card elsewhere. */}
          <div className="relative lg:col-span-4">
            <div className="relative mx-auto aspect-[4/5] w-[min(72vw,20rem)] lg:w-full lg:max-w-[26rem]">
              <canvas ref={canvas} aria-hidden className="xray-canvas absolute inset-0 size-full" />
              <div data-flip className="xray-flip absolute inset-0" aria-hidden>
                <Image src={packSrc(p, "back")} alt="" fill sizes="(min-width:1024px) 26rem, 72vw" className="object-contain drop-shadow-[0_30px_40px_rgb(0_0_0/0.35)]" />
              </div>
              <span className="sr-only">{packAlt(p, "back")}</span>
            </div>
            <p data-xray-hint className="xray-canvas pointer-events-none mt-4 text-center text-[0.75rem] font-semibold tracking-[0.14em] text-white/55 uppercase">
              Scroll to turn the pack ↓
            </p>
          </div>

          {/* Dose cards: arrive one by one (desktop) or as a grid (elsewhere). */}
          <div className="lg:col-span-4">
            <p className="text-[0.8125rem] text-white/55 lg:hidden">
              {need.name} · first {list.length} of {doseCount(p)} actives
            </p>
            <ul data-dose-grid className="mt-3 grid grid-cols-2 gap-2.5 lg:mt-0 lg:grid-cols-1 lg:gap-3" aria-label={`First ${list.length} actives in ${p.name}`}>
              {list.map((a) => {
                const d = parseDose(a.dose);
                return (
                  <li key={a.name} data-dose-card className="flex items-center gap-3 rounded-2xl bg-white/[0.07] p-3 ring-1 ring-white/12 backdrop-blur lg:p-3.5">
                    <span className="relative hidden size-11 shrink-0 overflow-hidden rounded-xl bg-white/90 sm:block">
                      <Image src={ingredientImage(a.name)} alt="" fill sizes="44px" className="object-cover" />
                    </span>
                    <span className="min-w-0">
                      <span className="tnum block font-display text-[1.25rem] leading-none font-bold text-white lg:text-[1.375rem]">
                        {d ? (
                          <>
                            <span data-count={d.value} data-dec={d.decimals}>
                              {fmt(d.value, d.decimals)}
                            </span>
                            <span className="text-[0.8em] font-semibold text-sky-2">{d.unit}</span>
                          </>
                        ) : (
                          a.dose
                        )}
                      </span>
                      <span className="mt-1 line-clamp-2 block text-[0.75rem] leading-snug text-white/65">{a.name}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-6 lg:hidden">
              <p className="text-[0.9375rem] text-white/70">
                <strong className="font-semibold text-white">{doseCount(p)} actives</strong> · 0 proprietary blends
              </p>
              <Link href={`/products/${p.slug}`} className="btn mt-4">
                See {p.name.replace("™", "")}
              </Link>
            </div>
          </div>
        </div>

        {/* Lines from the pack to each dose card (desktop story only). */}
        <svg ref={svg} aria-hidden className="xray-canvas pointer-events-none absolute inset-0 size-full" fill="none">
          {list.map((a, n) => (
            <path key={a.name} data-line={n} pathLength={1} stroke="rgb(94 159 242 / .7)" strokeWidth="1.25" strokeDasharray="1" strokeDashoffset="0" />
          ))}
        </svg>
      </div>

      {/* The whole label, as real text. */}
      <div className="wrap pb-16 lg:pb-24">
        <details className="group rounded-3xl bg-white/[0.05] ring-1 ring-white/12">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-display text-[1.0625rem] font-semibold text-white [&::-webkit-details-marker]:hidden">
            See the full label: all {doseCount(p)} actives in {p.name}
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
        </details>
      </div>
    </section>
  );
}
