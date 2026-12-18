"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Product } from "@/data/products";
import { CAPSULE_SLUGS } from "@/data/capsules";
import { heldPhoto, packAlt, packSrc, plinthSrc } from "@/lib/media";
import { reduceMotion } from "@/lib/gsap";
import { PDP } from "@/data/copy/pdp";
import { Turntable } from "./Turntable";

/**
 * Product pictures (v10 split-stage). Desktop: a vertical thumbnail rail beside one calm stage that stays
 * in view while the buy column scrolls. Phone: a swipeable 4:3 strip with its thumbnails underneath.
 * Order: the pack, the photo from the shopper's day, held, a 360 turn, the back label, then a tile that
 * opens Look closer.
 */

type View = "pack" | "scene" | "held" | "turn" | "back";

export const sceneSrc = (p: Product, small = false) =>
  `/media/v10/pdp/${p.slug}${small ? "-720" : ""}.webp`;

function viewsFor(
  p: Product,
): { id: View; label: string; thumb: string; fit: "cover" | "contain" }[] {
  if (p.status !== "live") return [];
  const held = heldPhoto(p);
  return [
    { id: "pack", label: PDP.gallery.pack, thumb: plinthSrc(p), fit: "cover" },
    ...(CAPSULE_SLUGS.has(p.slug)
      ? [
          {
            id: "scene" as const,
            label: PDP.gallery.scene,
            thumb: sceneSrc(p, true),
            fit: "cover" as const,
          },
        ]
      : []),
    ...(held
      ? [
          {
            id: "held" as const,
            label: PDP.gallery.held,
            thumb: held.src,
            fit: "cover" as const,
          },
        ]
      : []),
    {
      id: "turn",
      label: PDP.gallery.turn,
      thumb: packSrc(p, "front"),
      fit: "contain",
    },
    {
      id: "back",
      label: PDP.gallery.back,
      thumb: packSrc(p, "back"),
      fit: "contain",
    },
  ];
}

export function Gallery({ p }: { p: Product }) {
  const live = p.status === "live";
  const views = viewsFor(p);
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const held = heldPhoto(p);
  const wide = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 1024px)").matches;

  const select = (i: number) => {
    setActive(i);
    const el = track.current;
    if (el && !wide())
      el.scrollTo({
        left: i * el.clientWidth,
        behavior: reduceMotion() ? "auto" : "smooth",
      });
  };
  const onScroll = () => {
    const el = track.current;
    if (!el || wide() || !el.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== active) setActive(i);
  };

  // Coming-soon: one calm picture, nothing to switch.
  if (!live) {
    return (
      <div className="lg:col-span-7">
        <div className="c-media aspect-[4/3] lg:aspect-[5/4]">
          <Image
            src={plinthSrc(p)}
            alt={packAlt(p)}
            fill
            priority
            sizes="(min-width:1024px) 55vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="lg:sticky lg:top-[calc(var(--sticky-top,76px)+1rem)] min-w-0 lg:col-span-7 lg:self-start"
      role="group"
      aria-roledescription="carousel"
      aria-label={PDP.gallery.label}
    >
      <div className="flex min-w-0 flex-col gap-3 lg:flex-row-reverse lg:gap-4">
        <div className="c-media relative aspect-[4/3] min-w-0 flex-1 lg:aspect-auto lg:h-[min(calc(100svh-8.5rem),46rem)]">
          <div
            ref={track}
            onScroll={onScroll}
            className="no-scrollbar absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain lg:block lg:overflow-visible"
          >
            {views.map((v, i) => {
              const on = i === active;
              return (
                <div
                  key={v.id}
                  className={`relative h-full w-full flex-none snap-center lg:absolute lg:inset-0 ${on ? "" : "lg:hidden"}`}
                  aria-hidden={!on ? true : undefined}
                >
                  {v.id === "pack" && (
                    <Image
                      src={plinthSrc(p)}
                      alt={packAlt(p)}
                      fill
                      priority
                      data-pack={p.slug}
                      sizes="(min-width:1024px) 50vw, 100vw"
                      className="object-cover"
                    />
                  )}
                  {v.id === "scene" && (
                    <Image
                      src={sceneSrc(p)}
                      alt={PDP.gallery.sceneAlt(p.name)}
                      fill
                      sizes="(min-width:1024px) 50vw, 100vw"
                      className="object-cover"
                    />
                  )}
                  {v.id === "held" && held && (
                    <Image
                      src={held.src}
                      alt={held.alt}
                      fill
                      sizes="(min-width:1024px) 50vw, 100vw"
                      className="object-cover object-[50%_30%]"
                    />
                  )}
                  {v.id === "turn" &&
                    (on ? (
                      <div className="absolute inset-[6%_16%]">
                        <Turntable p={p} />
                        <p className="c-note pointer-events-none absolute inset-x-0 -bottom-1 text-center">
                          {PDP.gallery.turnHint}
                        </p>
                      </div>
                    ) : (
                      <Image
                        src={packSrc(p, "front")}
                        alt=""
                        fill
                        sizes="50vw"
                        className="object-contain p-[8%]"
                      />
                    ))}
                  {v.id === "back" && (
                    <Image
                      src={packSrc(p, "back")}
                      alt={packAlt(p, "back")}
                      fill
                      sizes="(min-width:1024px) 50vw, 100vw"
                      className="object-contain p-[8%]"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div
          className="no-scrollbar hidden gap-2 lg:flex lg:w-[4.75rem] lg:flex-none lg:flex-col"
          role="group"
          aria-label={PDP.gallery.label}
        >
          {views.map((v, i) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={active === i}
              aria-label={v.label}
              title={v.label}
              onClick={() => select(i)}
              className={`pdp-thumb c-media relative size-16 flex-none transition-[opacity,scale] duration-200 lg:size-[4.75rem] ${active === i ? "is-on" : "opacity-70 hover:opacity-100"}`}
            >
              <Image
                src={v.thumb}
                alt=""
                fill
                sizes="76px"
                className={
                  v.fit === "cover" ? "object-cover" : "object-contain p-1.5"
                }
              />
            </button>
          ))}
          <Link
            href={`/look-closer?p=${p.slug}`}
            aria-label={PDP.gallery.look}
            title={PDP.gallery.look}
            className="pdp-thumb c-media c-press relative flex size-16 flex-none items-end lg:size-[4.75rem]"
          >
            <Image
              src={packSrc(p, "macro")}
              alt=""
              fill
              sizes="76px"
              className="object-cover"
            />
            <span className="relative m-1 rounded-full bg-[var(--c-deep)] px-2 py-0.5 text-[0.75rem] leading-tight font-semibold text-[var(--c-on-deep)]">
              {PDP.gallery.look}
            </span>
          </Link>
        </div>
        <div className="flex justify-center gap-1.5 lg:hidden" aria-hidden>
          {views.map((v, i) => (
            <span
              key={v.id}
              className={`h-1.5 rounded-full transition-all duration-200 ${active === i ? "w-5 bg-[var(--c-deep)]" : "w-1.5 bg-[var(--c-soft)] opacity-50"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
