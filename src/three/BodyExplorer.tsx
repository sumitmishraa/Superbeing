"use client";

/**
 * 3D Body Explorer (Module 3). A holographic "AI human" on a dark stage: tap a glowing point (or
 * a zone chip) and the camera glides to it while the panel beside it lists the formulas built
 * for that part of the body, with price per day and Add to cart, plus one Food First idea.
 * 3D is the default; reduced motion and the visitor's own "2D" choice get the SVG map. Every zone
 * is also a real button, so the explorer works by keyboard and screen reader alone.
 */

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GOAL_BY_ID, ZONES, ZONE_BY_ID, type ZoneId } from "@/data/truth/goals";
import { PRODUCT_BY_SLUG, type Product } from "@/data/products";
import { FLAGS } from "@/lib/flags";
import { packAlt, packSrc } from "@/lib/media";
import { perDayLabel, perServe } from "@/lib/pricing";
import { setTier, useTier, type Tier } from "@/lib/quality";
import { track } from "@/lib/analytics";
import { gsap, reduceMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";

const Body3D = dynamic(
  async () => {
    const [{ Stage }, { BodyScene }] = await Promise.all([import("./Stage"), import("./Body")]);
    function Body3DInner({ tier, active, onSelect, progress }: { tier: Tier; active: ZoneId | null; onSelect: (z: ZoneId) => void; progress: React.RefObject<number> }) {
      return (
        <Stage tier={tier} className="absolute inset-0" camera={{ position: [0, 1.1, 3.6], fov: 30 }} label="Interactive 3D body. Use the zone buttons to explore by keyboard.">
          <BodyScene tier={tier} active={active} onSelect={onSelect} scrollProgress={progress} />
        </Stage>
      );
    }
    return Body3DInner;
  },
  { ssr: false, loading: () => <BodyMap2D active={null} onSelect={() => {}} loading /> },
);

/** SVG figure: the reduced-motion / no-WebGL / "2D" experience, drawn for the dark stage. */
export function BodyMap2D({ active, onSelect, loading }: { active: ZoneId | null; onSelect: (z: ZoneId) => void; loading?: boolean }) {
  return (
    <svg viewBox="0 0 100 200" className="absolute inset-0 m-auto h-[88%] w-auto" aria-hidden={loading ? true : undefined} role={loading ? undefined : "group"} aria-label={loading ? undefined : "Body map"}>
      <g fill="rgb(143 227 200 / .1)" stroke="rgb(143 227 200 / .55)" strokeWidth="0.7" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="50" cy="15" rx="10" ry="11.5" />
        <path d="M45 26 h10 v5 h-10 z" />
        <path d="M33 33 Q50 28 67 33 L69 52 Q66 70 64 98 Q50 104 36 98 Q34 70 31 52 Z" />
        <path d="M33 34 L24 66 L22 96" fill="none" strokeWidth="9" stroke="rgb(143 227 200 / .18)" />
        <path d="M67 34 L76 66 L78 96" fill="none" strokeWidth="9" stroke="rgb(143 227 200 / .18)" />
        <path d="M43 99 L41 146 L41 194" fill="none" strokeWidth="13" stroke="rgb(143 227 200 / .18)" />
        <path d="M57 99 L59 146 L59 194" fill="none" strokeWidth="13" stroke="rgb(143 227 200 / .18)" />
      </g>
      {!loading &&
        ZONES.map((z) => {
          const on = active === z.id;
          return (
            <g key={z.id} transform={`translate(${z.x} ${z.y * 2})`} className="cursor-pointer" onClick={() => onSelect(z.id)}>
              <circle r={on ? 4 : 2.8} fill="var(--haldi)" />
              <circle r="7" fill="transparent" />
            </g>
          );
        })}
    </svg>
  );
}

/** Formulas for a zone: its goals' products, live first, no duplicates, at most three. */
function zoneProducts(zone: ZoneId): Product[] {
  const slugs = ZONE_BY_ID[zone].goals
    .map((g) => GOAL_BY_ID[g])
    .filter((g) => g && (!g.flag || FLAGS[g.flag]))
    .flatMap((g) => g.slugs);
  const list = [...new Set(slugs)].map((s) => PRODUCT_BY_SLUG[s]).filter((p): p is Product => !!p);
  return list.sort((a, b) => (a.status === b.status ? 0 : a.status === "live" ? -1 : 1)).slice(0, 3);
}

function ZonePanel({ zone, onClear }: { zone: ZoneId; onClear: () => void }) {
  const z = ZONE_BY_ID[zone];
  const products = zoneProducts(zone);
  const goal = GOAL_BY_ID[z.goals[0]];
  const add = useStore((s) => s.addToCart);
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (reduceMotion()) return;
      gsap.from("[data-rise-panel]", { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.06, ease: "expo.out" });
    },
    { scope: root, dependencies: [zone], revertOnUpdate: true },
  );
  return (
    <div ref={root} aria-live="polite">
      <div data-rise-panel className="flex items-center justify-between gap-3">
        <p className="font-display text-[1rem] font-semibold text-sky-2">Built for this</p>
        <button type="button" onClick={onClear} className="text-[0.8125rem] text-snow/60 underline underline-offset-4 hover:text-snow">
          All areas
        </button>
      </div>
      <h3 data-rise-panel className="font-display mt-3 text-[clamp(2rem,1.4rem+1.8vw,3rem)] leading-[0.98] font-bold tracking-[-0.035em] text-snow">
        {z.label}
      </h3>
      <p data-rise-panel className="mt-2 text-[1rem] text-snow/70">{z.blurb}</p>

      <ul className="mt-6 space-y-3">
        {products.map((p) => {
          const live = p.status === "live";
          return (
            <li key={p.slug} data-rise-panel className="flex items-center gap-4 rounded-2xl bg-snow/[0.06] p-3 ring-1 ring-snow/10 transition-colors hover:bg-snow/[0.1]">
              <Link href={`/products/${p.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-snow/90">
                <Image src={packSrc(p, "front")} alt={packAlt(p)} fill sizes="80px" className="object-contain p-1.5" data-pack={p.slug} />
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/products/${p.slug}`} className="block truncate font-semibold text-snow hover:underline">
                  {p.name}
                </Link>
                <p className="tnum mt-0.5 text-[0.8125rem] text-snow/60">{live ? `₹${p.price.toLocaleString("en-IN")} · ${perDayLabel(perServe(p, "standard"))}` : "Coming soon"}</p>
              </div>
              {live && (
                <button type="button" className="btn btn-sm shrink-0" onClick={() => add(p.slug, { option: "standard", open: true })} aria-label={`Add ${p.name} to cart`}>
                  Add
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {goal?.food?.length ? (
        <p data-rise-panel className="mt-5 rounded-2xl border border-snow/15 p-4 text-[0.875rem] text-snow/75">
          <span className="font-semibold text-snow">Food first: </span>
          {goal.food.slice(0, 3).join(", ")}.
        </p>
      ) : null}
      {goal && (
        <Link data-rise-panel href={`/goals/${goal.id}`} className="mt-5 inline-block text-[0.9375rem] text-snow underline underline-offset-4">
          Everything for {goal.label.toLowerCase()} →
        </Link>
      )}
    </div>
  );
}

export function BodyExplorer({ heading = true, tall }: { heading?: boolean; tall?: boolean }) {
  const tier = useTier();
  const [active, setActive] = useState<ZoneId | null>(null);
  const progress = useRef(0);
  const section = useRef<HTMLElement>(null);
  // 3D unless the visitor reduced motion or chose 2D ("static"). Weak devices get the lite scene.
  const show3D = tier !== "static";
  const sceneTier: Tier = tier === "full" ? "full" : "lite";

  useEffect(() => {
    if (!section.current) return;
    const st = ScrollTrigger.create({ trigger: section.current, start: "top bottom", end: "bottom top", onUpdate: (s) => (progress.current = s.progress) });
    return () => st.kill();
  }, []);

  const select = (z: ZoneId) => {
    setActive(z);
    track("body_zone_tap", { zone: z, tier });
  };

  return (
    <section ref={section} className="grain bleed overflow-hidden bg-night text-snow" aria-labelledby={heading ? "body-h" : undefined}>
      <div className={`relative z-[2] grid items-center gap-10 py-16 md:py-24 lg:grid-cols-12 lg:gap-14 lg:py-0 ${tall ? "lg:min-h-[86svh]" : ""}`}>
        {/* The viewport runs to the left edge of the screen on desktop; inset with rounded corners on phones. */}
        <div className="relative px-[var(--gutter)] lg:col-span-7 lg:self-stretch lg:px-0">
          <div className={`relative w-full overflow-hidden rounded-[1.5rem] bg-[radial-gradient(ellipse_at_50%_45%,#123b78_0%,#021d42_70%)] ring-1 ring-snow/10 lg:h-full lg:rounded-none lg:rounded-r-[2.5rem] lg:ring-0 ${tall ? "h-[68svh] min-h-[480px] lg:min-h-[86svh]" : "h-[62svh] min-h-[460px] max-h-[680px] lg:max-h-none lg:min-h-[640px]"}`}>
            {show3D ? <Body3D tier={sceneTier} active={active} onSelect={select} progress={progress} /> : <BodyMap2D active={active} onSelect={select} />}
            <p className="pointer-events-none absolute top-5 left-5 flex items-center gap-2 rounded-full bg-snow/10 px-3 py-1.5 text-[0.75rem] text-snow/80 backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-haldi" aria-hidden />
              {active ? ZONE_BY_ID[active].label : "Tap a glowing point · drag to turn"}
            </p>
            <div className="absolute right-4 bottom-4 flex gap-1 rounded-full bg-snow/10 p-1 text-[0.75rem] backdrop-blur">
              <button type="button" className={`rounded-full px-3 py-1.5 ${show3D ? "bg-snow text-charcoal" : "text-snow/80"}`} onClick={() => setTier(null)} aria-pressed={show3D}>
                3D
              </button>
              <button type="button" className={`rounded-full px-3 py-1.5 ${!show3D ? "bg-snow text-charcoal" : "text-snow/80"}`} onClick={() => setTier("static")} aria-pressed={!show3D}>
                2D
              </button>
            </div>
          </div>
        </div>

        <div className="px-[var(--gutter)] lg:col-span-5 lg:py-24 lg:pr-[var(--gutter)] lg:pl-0">
          {active ? (
            <ZonePanel zone={active} onClear={() => setActive(null)} />
          ) : (
            <>
              {heading && (
                <>
                  <h2 id="body-h" className="font-display text-[clamp(2.5rem,1.4rem+3.4vw,4.25rem)] leading-[0.95] font-bold tracking-[-0.04em] text-snow">
                    Tap where you want <em className="font-serif font-normal text-sky-2">support.</em>
                  </h2>
                  <p className="mt-4 max-w-[30rem] text-[1.0625rem] leading-relaxed text-snow/70">Pick a point on the body. We&apos;ll show the formulas built for it, what food can do first, and every dose on the label.</p>
                </>
              )}
              <ul className="mt-8 flex flex-wrap gap-2" aria-label="Body areas">
                {ZONES.map((z) => (
                  <li key={z.id}>
                    <button
                      type="button"
                      onClick={() => select(z.id)}
                      className="rounded-full bg-snow/[0.07] px-4 py-2 text-[0.875rem] text-snow/85 ring-1 ring-snow/15 transition-colors hover:bg-snow/15 hover:text-snow"
                    >
                      {z.label}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/find" className="btn">
                  Find my fit in 3 questions
                </Link>
                <Link href="/guide" className="btn btn-outline !text-snow ![box-shadow:inset_0_0_0_1.5px_rgb(247_244_238/.5)] hover:!bg-snow hover:!text-charcoal">
                  Ask SuperGuide
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
