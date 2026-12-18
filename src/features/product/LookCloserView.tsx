"use client";

/**
 * Look Closer (v10 Care). Five angles on any pack: front, back, inside, taken apart, and in use. Live 3D
 * where the device allows; photos, an exploded drawing and the capsule diagram everywhere else. A small
 * buy box sits beside the viewer. Deep link: /look-closer?p=<slug>&angle=<id>.
 */

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PRODUCTS, formatINR, type Product } from "@/data/products";
import { capsuleGroups } from "@/data/capsules";
import { PACK_COMPONENTS, RECYCLING, STORAGE } from "@/data/truth/operations";
import { ROUTINE_META } from "@/data/truth/graph";
import { toolCrumbs } from "@/data/universe";
import { LOOK_ANGLES, LOOK_BUY, LOOK_DETAILS, LOOK_HERO, LOOK_HINTS, LOOK_NEXT, LOOK_USAGE_ALT } from "@/data/copy/look";
import { isRecommendable } from "@/lib/compliance";
import { is3D, useTier, type Tier } from "@/lib/quality";
import { perDayLabel } from "@/lib/pricing";
import { track } from "@/lib/analytics";
import type { TwinMode } from "@/three/Pack";
import { AddToCart } from "@/components/ui/AddToCart";
import { Care, NextStep, Reveal, Slip, SlipRow } from "@/components/care";
import { Inside } from "@/features/look/Inside";
import { Exploded, ExplodedThumb } from "@/features/look/Exploded";
import { Turntable } from "./Turntable";

const Twin3D = dynamic(
  async () => {
    const [{ Stage }, { PackTwin }] = await Promise.all([import("@/three/Stage"), import("@/three/Pack")]);
    return function Twin3DInner({ p, mode, tier }: { p: Product; mode: TwinMode; tier: Tier }) {
      return (
        <Stage tier={tier} className="absolute inset-0" camera={{ position: [0, 0.15, 3.3], fov: 34 }} label={`3D model of ${p.name}. Use the angle buttons to change the view.`}>
          <PackTwin product={p} mode={mode} tier={tier} />
        </Stage>
      );
    };
  },
  { ssr: false },
);

type Angle = "front" | "back" | "inside" | "exploded" | "usage";
const ANGLE_IDS: Angle[] = ["front", "back", "inside", "exploded", "usage"];
const LIVE = PRODUCTS.filter((p) => isRecommendable(p));

const usageSrc = (p: Product, small = false) => `/media/v10/pdp/${p.slug}${small ? "-720" : ""}.webp`;
const hasUsagePhoto = (p: Product) => Object.hasOwn(LOOK_USAGE_ALT, p.slug);

/** Invalid or missing values fall back to the first live pack and the front view. */
function readParams(sp: URLSearchParams | null): { slug: string; angle: Angle } {
  const p = sp?.get("p") ?? "";
  const a = sp?.get("angle") ?? "";
  return {
    slug: LIVE.some((x) => x.slug === p) ? p : (LIVE[0]?.slug ?? ""),
    angle: (ANGLE_IDS as string[]).includes(a) ? (a as Angle) : "front",
  };
}

/** Bead names that imply overnight timing are never shown (release timing is unvalidated). */
function safeGroups(p: Product) {
  let n = 0;
  return capsuleGroups(p).map((g) => {
    if (g.kind !== "bead") return g;
    n += 1;
    return /overnight|late-night|night/i.test(g.name) ? { ...g, name: `Bead group ${n}`, short: `Bead ${n}` } : g;
  });
}

/** A still photo that gives way to `fallback` if the file is missing. */
function Still({ src, alt, slug, fallback }: { src: string; alt: string; slug: string; fallback: React.ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  return <Image src={src} alt={alt} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-contain p-4 md:p-8" data-pack={slug} onError={() => setFailed(true)} />;
}

function AnglePic({ p, angle }: { p: Product; angle: Angle }) {
  if (angle === "exploded") return <ExplodedThumb />;
  const src = angle === "front" ? `/packs/${p.slug}/front.webp` : angle === "back" ? `/packs/${p.slug}/back.webp` : angle === "inside" ? `/packs/${p.slug}/macro.webp` : usageSrc(p, true);
  return <Image src={src} alt="" fill sizes="96px" className={angle === "usage" ? "object-cover" : "object-contain p-1"} />;
}

export function LookCloserView() {
  const tier = useTier();
  const can3d = is3D(tier);
  // Photos by default; the 3D model only runs after an explicit tap.
  const [want3d, setWant3d] = useState(false);
  const live3d = can3d && want3d;
  const sp = useSearchParams();
  // The address bar is the state: pick() rewrites it with replaceState, which Next feeds back into useSearchParams.
  const { slug, angle } = readParams(sp);
  const p = LIVE.find((x) => x.slug === slug) ?? LIVE[0];
  if (!p) return null;
  const meta = ROUTINE_META[p.slug];
  const parts = PACK_COMPONENTS[p.shape] ?? [];
  const perDay = p.days > 0 ? p.price / p.days : p.price;

  const writeUrl = (s: string, a: Angle) => {
    // Keep any other query (?quality=, ?mode=) the shopper arrived with.
    const q = new URLSearchParams(window.location.search);
    q.set("p", s);
    q.set("angle", a);
    window.history.replaceState(null, "", `${window.location.pathname}?${q.toString()}`);
  };
  const pick = (a: Angle) => {
    writeUrl(p.slug, a);
    track("look_closer", { slug: p.slug, angle: a, live3d });
  };
  const pickProduct = (s: string) => {
    writeUrl(s, angle);
  };
  const onAngleKey = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const j = (i + d + ANGLE_IDS.length) % ANGLE_IDS.length;
    pick(ANGLE_IDS[j]);
    (e.currentTarget.parentElement?.children[j] as HTMLElement | undefined)?.focus();
  };

  const turn = <Turntable p={p} />;
  const usageList = (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <ul className="w-full max-w-[420px] space-y-2">
        {[meta?.note ?? p.howToTake, p.serve, STORAGE[p.shape]].filter(Boolean).map((x) => (
          <li key={x} className="c-raised p-4 text-[1rem] text-charcoal">
            {x}
          </li>
        ))}
      </ul>
    </div>
  );

  let stage: React.ReactNode;
  if (angle === "inside") {
    stage = (
      <Inside name={p.name} slug={p.slug} groups={safeGroups(p)} />
    );
  } else if (live3d) {
    stage = <Twin3D p={p} mode={angle as TwinMode} tier={tier} />;
  } else if (angle === "front") {
    stage = turn;
  } else if (angle === "back") {
    stage = <Still key={p.slug} src={`/packs/${p.slug}/back.webp`} alt={`Back of the ${p.name} pack, listing every dose`} slug={p.slug} fallback={turn} />;
  } else if (angle === "exploded") {
    stage = <Exploded key={p.slug} name={p.name} parts={parts} />;
  } else {
    stage = hasUsagePhoto(p) ? (
      <Image key={p.slug} src={usageSrc(p)} alt={LOOK_USAGE_ALT[p.slug]} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
    ) : (
      usageList
    );
  }

  const crumbs = toolCrumbs("/look-closer", LOOK_HERO.crumb);
  const caption = live3d && angle !== "inside" ? LOOK_HINTS.live3d : LOOK_ANGLES[angle].caption;

  return (
    <Care>
      <div className="wrap grid gap-x-12 gap-y-6 pt-5 pb-10 md:pt-8 lg:grid-cols-12 lg:pb-16">
        <div className="order-2 min-w-0 lg:order-none lg:col-span-7 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="lk-stage aspect-square max-h-[78svh] w-full">{stage}</div>
          {can3d && angle !== "inside" && (
            <button type="button" className="c-link mt-3" aria-pressed={want3d} onClick={() => { setWant3d((v) => !v); track("look_closer", { slug: p.slug, angle, live3d: !want3d }); }}>
              {want3d ? LOOK_HINTS.back2d : LOOK_HINTS.try3d}
            </button>
          )}
          <p className="c-note mt-3" aria-live="polite">
            {caption}
            {!can3d && angle !== "inside" && angle !== "exploded" && angle !== "usage" ? ` ${LOOK_HINTS.still}` : ""}
          </p>
          <div role="radiogroup" aria-label={LOOK_HERO.angleLabel} className="mt-3 grid grid-cols-5 gap-2">
            {ANGLE_IDS.map((a, i) => (
              <button key={a} type="button" role="radio" aria-checked={angle === a} tabIndex={angle === a ? 0 : -1} className="lk-angle" onClick={() => pick(a)} onKeyDown={(e) => onAngleKey(e, i)}>
                <span className="lk-angle-pic">
                  <AnglePic p={p} angle={a} />
                </span>
                {LOOK_ANGLES[a].label}
              </button>
            ))}
          </div>
        </div>

        <div className="order-1 min-w-0 lg:order-none lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:pt-4">
          <nav aria-label="Breadcrumb" className="mb-4 text-[0.875rem] text-graphite">
            <ol className="flex flex-wrap items-center gap-x-2">
              {crumbs.map((c, i) => (
                <li key={c.label} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden>/</span>}
                  {c.href ? <Link href={c.href} className="hover:text-accent">{c.label}</Link> : <span aria-current="page" className="text-charcoal">{c.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="c-display" data-split>
            {LOOK_HERO.title}
          </h1>
          <p className="c-lead mt-4" data-rise>
            {LOOK_HERO.lead}
          </p>
        </div>

        <div className="order-3 flex min-w-0 flex-col gap-6 lg:order-none lg:col-span-5 lg:col-start-8 lg:row-start-2">
          <div role="radiogroup" aria-label={LOOK_HERO.productLabel} className="flex flex-wrap gap-2">
            {LIVE.map((x) => (
              <button key={x.slug} type="button" role="radio" aria-checked={x.slug === p.slug} className="c-chip" onClick={() => pickProduct(x.slug)}>
                {x.name}
              </button>
            ))}
          </div>

          <section className="c-field flex flex-col gap-4 p-5 md:p-6" aria-label={LOOK_BUY.title}>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="c-h3">{p.name}</h2>
              <p className="c-num text-[1.5rem] font-semibold text-charcoal">{formatINR(p.price)}</p>
            </div>
            <Slip>
              <SlipRow label={LOOK_BUY.buyOnce} value={`${p.packCount}, ${p.days} days`} />
              <SlipRow label={LOOK_BUY.perDay} value={<span data-perday>{perDayLabel(perDay)}</span>} />
            </Slip>
            <AddToCart product={p} withPrice={p.price} className="w-full justify-center" />
            <p className="c-note">{LOOK_BUY.delivery}</p>
            <p className="c-note">{LOOK_BUY.monthly}</p>
            <Link href={`/products/${p.slug}`} className="c-link self-start">
              {LOOK_BUY.page(p.name)}
            </Link>
            <p className="c-note">{LOOK_BUY.safety}</p>
          </section>

          <Reveal summary={LOOK_DETAILS.summary}>
            <Slip>
              <SlipRow label={LOOK_DETAILS.take} value={meta?.note ?? p.howToTake} />
              <SlipRow label={LOOK_DETAILS.serving} value={p.serve} />
              <SlipRow label={LOOK_DETAILS.inPack} value={parts.join(", ")} />
              <SlipRow label={LOOK_DETAILS.storage} value={STORAGE[p.shape]} />
              <SlipRow label={LOOK_DETAILS.recycling} value={RECYCLING[p.shape]} />
            </Slip>
          </Reveal>
        </div>
      </div>

      <NextStep
        title={LOOK_NEXT.title}
        text={LOOK_NEXT.text}
        href={`/products/${p.slug}`}
        cta={LOOK_NEXT.cta(p.name)}
        image={hasUsagePhoto(p) ? { src: usageSrc(p), alt: LOOK_USAGE_ALT[p.slug] } : undefined}
      />
    </Care>
  );
}
