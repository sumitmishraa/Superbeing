"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { formatINR } from "@/data/products";
import { ROUTINES, ROUTINE_OFF, routinePrice, routineProducts } from "@/data/routines";
import { packAlt, plinthSrc } from "@/lib/media";
import { gsap, useGSAP } from "@/lib/gsap";
import { Icon } from "@/components/ui";
import { RoutineAddButton } from "./RoutineAddButton";

/**
 * Home section: the three routines as wide panels. On desktop with motion allowed, the section pins
 * and the panels slide sideways as you scroll (never longer than 1.5 viewports). On phones and with
 * reduced motion it is a snap-scroll rail you swipe through. Content is the same either way.
 */
export function RoutinesBand() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const off = Math.round(ROUTINE_OFF * 100);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const section = root.current;
        const track = rail.current;
        if (!section || !track) return;
        section.dataset.pinned = "true";
        // Travel until the last panel's right edge meets the rail's right gutter (offsets ignore transforms).
        const distance = () => {
          const first = track.firstElementChild as HTMLElement | null;
          const last = track.lastElementChild as HTMLElement | null;
          if (!first || !last) return 0;
          const cs = getComputedStyle(track);
          const content = last.offsetLeft - first.offsetLeft + last.offsetWidth + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
          return Math.max(0, content - track.clientWidth);
        };
        if (distance() < 24) {
          delete section.dataset.pinned;
          return;
        }
        gsap.to(track.children, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "center center",
            end: () => `+=${Math.min(distance(), window.innerHeight * 1.5)}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        return () => {
          delete section.dataset.pinned;
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="group overflow-hidden bg-off" aria-labelledby="routines-h">
      <div className="wrap section-tight">
        <h2 id="routines-h" className="h2" data-split>
          Two capsules that belong <em className="font-serif font-normal">together.</em>
        </h2>
        <p className="lead mt-3">Three routines, each a pair from the range. Buy both one-time and the cart takes {off}% off the pair.</p>

        <div
          ref={rail}
          className="no-scrollbar -mx-[var(--gutter)] mt-8 flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-4 overflow-x-auto px-[var(--gutter)] pb-2 group-data-[pinned=true]:snap-none group-data-[pinned=true]:overflow-visible"
          role="list"
        >
          {ROUTINES.map((r) => {
            const products = routineProducts(r);
            const { mrp, price, saves } = routinePrice(r);
            return (
              <article
                key={r.id}
                role="listitem"
                className="grid w-[86%] shrink-0 snap-start gap-5 rounded-[1.75rem] bg-surface p-4 ring-1 ring-line sm:w-[70%] sm:p-6 lg:w-[min(64vw,52rem)] lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-8"
                aria-labelledby={`band-${r.id}`}
              >
                <div className="grid grid-cols-2 gap-3">
                  {products.map((p) => (
                    <Link key={p.slug} href={`/products/${p.slug}`} className="relative block aspect-square overflow-hidden rounded-2xl ring-1 ring-line">
                      <Image src={plinthSrc(p)} alt={packAlt(p)} fill sizes="(min-width:1024px) 14rem, 40vw" className="object-cover" />
                    </Link>
                  ))}
                </div>
                <div className="min-w-0">
                  <h3 id={`band-${r.id}`} className="font-display text-[clamp(1.375rem,1.1rem+0.8vw,1.875rem)] leading-tight font-bold text-charcoal">
                    {r.name}
                  </h3>
                  <p className="mt-1 text-[0.9375rem] text-body">{r.tagline}</p>
                  <p className="mt-2 text-[0.8125rem] text-graphite">{products.map((p) => p.name).join(" + ")}</p>
                  <p className="tnum mt-4 flex flex-wrap items-baseline gap-x-2 text-charcoal">
                    <strong className="text-[1.5rem]">{formatINR(price)}</strong>
                    <span className="text-[0.875rem] text-graphite line-through">{formatINR(mrp)}</span>
                    <span className="text-[0.8125rem] font-semibold text-save">Save {formatINR(saves)}</span>
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <RoutineAddButton routine={r} source="home-band" />
                    <Link href={`/routines/${r.id}`} className="inline-flex items-center gap-1 text-[0.875rem] font-medium text-charcoal hover:text-accent">
                      See the routine <Icon.ChevronRight className="size-4" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
